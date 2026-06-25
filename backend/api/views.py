import logging
import socket
import ipaddress
import requests
from bs4 import BeautifulSoup
from urllib.parse import urlencode, urlparse
from django.db import models
from django.conf import settings
from django.contrib.auth import login as django_login
from rest_framework import viewsets, filters, status, generics
from rest_framework.decorators import action, api_view, permission_classes, throttle_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authentication import SessionAuthentication
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.pagination import PageNumberPagination
from rest_framework_simplejwt.tokens import RefreshToken
import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from allauth.socialaccount.models import SocialAccount
from .models import Profile, Project
from .serializers import (
    ProfileSerializer, ProfilePublicSerializer, ProfileListSerializer,
    ProjectSerializer, ProjectListSerializer, AvatarUploadSerializer,
    ThumbnailUploadSerializer,
)
from .permissions import IsOwnerOrReadOnly, IsProfileOwnerOrReadOnly
from .throttles import GitHubReposThrottle, OGImageThrottle, FileUploadThrottle, ProxyThrottle, AuthThrottle

logger = logging.getLogger(__name__)

# ─── SSRF Protection ─────────────────────────────────────────────────────────

PRIVATE_IP_PREFIXES = (
    '10.', '172.16.', '172.17.', '172.18.', '172.19.',
    '172.20.', '172.21.', '172.22.', '172.23.', '172.24.',
    '172.25.', '172.26.', '172.27.', '172.28.', '172.29.',
    '172.30.', '172.31.', '192.168.', '127.', '0.',
)
PRIVATE_HOSTNAMES = ('localhost', '127.0.0.1', '::1', '0.0.0.0')

def _is_private_ip(ip_str):
    """Check if an IP address string is private/reserved."""
    try:
        addr = ipaddress.ip_address(ip_str)
        return addr.is_private or addr.is_loopback or addr.is_link_local or addr.is_reserved
    except ValueError:
        return False

def is_safe_url(url):
    """Block requests to private/internal IPs to prevent SSRF."""
    try:
        parsed = urlparse(url)
        hostname = parsed.hostname or ''
        if hostname.lower() in PRIVATE_HOSTNAMES:
            return False
        try:
            infos = socket.getaddrinfo(hostname, 80)
            for family, _, _, _, sockaddr in infos:
                ip = sockaddr[0]
                if _is_private_ip(ip):
                    return False
        except (socket.gaierror, OSError):
            return False
        return True
    except Exception:
        return False


class StandardPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class ProfileViewSet(viewsets.ModelViewSet):
    """
    Profiles: owner sees all fields, visitors see only public fields.
    Lookup by username (slug).
    List/retrieve is public; write operations require auth.
    """
    queryset = Profile.objects.all().select_related('user').prefetch_related('user__socialaccount_set')
    permission_classes = [IsProfileOwnerOrReadOnly]
    lookup_field = 'slug'
    lookup_url_kwarg = 'slug'
    pagination_class = StandardPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__username', 'user__first_name', 'user__last_name', 'bio', 'display_name']
    ordering_fields = ['user__date_joined', 'user__username']
    ordering = ['-user__date_joined']

    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        obj = get_object_or_404(queryset, slug__iexact=self.kwargs[self.lookup_url_kwarg])
        self.check_object_permissions(self.request, obj)
        return obj

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated(), IsProfileOwnerOrReadOnly()]

    def get_serializer_class(self):
        if self.action == 'list':
            return ProfileListSerializer
        if not self.request.user.is_authenticated:
            return ProfilePublicSerializer
        slug = self.kwargs.get(self.lookup_url_kwarg)
        if slug:
            profile = Profile.objects.only('user').filter(slug__iexact=slug).first()
            if profile and profile.user != self.request.user:
                return ProfilePublicSerializer
        return ProfileSerializer

    def get_queryset(self):
        return Profile.objects.all().select_related('user').prefetch_related('user__socialaccount_set')

    def perform_update(self, serializer):
        if serializer.instance.user != self.request.user:
            self.permission_denied(self.request)
        serializer.save()

    def perform_destroy(self, instance):
        if instance.user != self.request.user:
            self.permission_denied(self.request)
        instance.delete()

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """Get current user's full profile"""
        try:
            profile = Profile.objects.select_related('user').prefetch_related('user__socialaccount_set').get(user=request.user)
            serializer = ProfileSerializer(profile)
            return Response(serializer.data)
        except Profile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found for current user'},
                status=status.HTTP_404_NOT_FOUND
            )


class ProjectFilter(django_filters.FilterSet):
    project_type = django_filters.CharFilter(lookup_expr='exact')
    technologies = django_filters.CharFilter(lookup_expr='icontains')

    class Meta:
        model = Project
        fields = ['project_type', 'technologies']

class ProjectViewSet(viewsets.ModelViewSet):
    """
    Projects: list/retrieve is public (only public projects shown to unauthenticated users).
    Owners see all their projects (public + private).
    Write operations require authentication.
    """
    serializer_class = ProjectSerializer
    permission_classes = [IsOwnerOrReadOnly]
    pagination_class = StandardPagination
    filterset_class = ProjectFilter
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'repo_name', 'technologies', 'owner__username']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return ProjectListSerializer
        return ProjectSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'by_username']:
            return [AllowAny()]
        return [IsAuthenticated(), IsOwnerOrReadOnly()]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.is_staff:
                return Project.objects.all().select_related('owner')
            return Project.objects.filter(
                models.Q(owner=user) | models.Q(is_public=True)
            ).select_related('owner')
        return Project.objects.filter(is_public=True).select_related('owner')

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        if serializer.instance.owner != self.request.user:
            self.permission_denied(self.request)
        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner != self.request.user:
            self.permission_denied(self.request)
        instance.delete()

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_projects(self, request):
        """Get current user's projects (including private)"""
        projects = Project.objects.select_related('owner').filter(owner=request.user).order_by('-created_at')
        page = self.paginate_queryset(projects)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(projects, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def by_username(self, request):
        """Get projects by username - unauthenticated see only public, owners see all"""
        username = request.query_params.get('username')
        if not username:
            return Response(
                {'detail': 'username query parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        is_owner = request.user.is_authenticated and request.user.username == username
        if is_owner:
            projects = Project.objects.select_related('owner').filter(owner__username=username).order_by('-created_at')
        else:
            projects = Project.objects.select_related('owner').filter(
                owner__username=username, is_public=True
            ).order_by('-created_at')
        page = self.paginate_queryset(projects)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(projects, many=True)
        return Response(serializer.data)


class AvatarUploadView(generics.GenericAPIView):
    """Upload profile avatar to Cloudinary"""
    permission_classes = [IsAuthenticated]
    serializer_class = AvatarUploadSerializer
    throttle_classes = [FileUploadThrottle]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            import cloudinary.uploader
            file = serializer.validated_data['file']
            result = cloudinary.uploader.upload(
                file,
                folder='brethren-hq/avatars',
                resource_type='auto',
                quality='auto',
                fetch_format='auto',
                width=400,
                height=400,
                crop='fill',
                gravity='face',
                tags=['avatar', request.user.username],
            )
            url = result['secure_url']
            profile = get_object_or_404(Profile, user=request.user)
            profile.avatar = url
            profile.save(update_fields=['avatar'])
            logger.info(f"Avatar uploaded for user {request.user.username}")
            return Response({'url': url, 'message': 'Avatar uploaded successfully'}, status=status.HTTP_200_OK)
        except Exception as e:
            logger.exception('Upload error')
            return Response({'detail': 'Upload failed. Please try again.'}, status=status.HTTP_400_BAD_REQUEST)


class ThumbnailUploadView(generics.GenericAPIView):
    """Upload a project thumbnail image to Cloudinary"""
    permission_classes = [IsAuthenticated]
    serializer_class = ThumbnailUploadSerializer
    throttle_classes = [FileUploadThrottle]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            import cloudinary.uploader
            file = serializer.validated_data['file']
            result = cloudinary.uploader.upload(
                file,
                folder='brethren-hq/thumbnails',
                resource_type='auto',
                quality='auto',
                fetch_format='auto',
                tags=['thumbnail', request.user.username],
            )
            url = result['secure_url']
            logger.info(f"Thumbnail uploaded for user {request.user.username}")
            return Response({'url': url, 'message': 'Thumbnail uploaded successfully'}, status=status.HTTP_200_OK)
        except Exception as e:
            logger.exception('Upload error')
            return Response({'detail': 'Upload failed. Please try again.'}, status=status.HTTP_400_BAD_REQUEST)


class GitHubStatusView(generics.GenericAPIView):
    """Check if the current user has GitHub connected via Allauth"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            social_account = SocialAccount.objects.get(
                user=request.user,
                provider='github'
            )
            extra_data = social_account.extra_data
            github_username = extra_data.get('login', '')
            github_avatar = extra_data.get('avatar_url', '')
            public_repos = extra_data.get('public_repos', 0)
            github_email = extra_data.get('email') or ''

            # If no public email, try primary email from /user/emails
            if not github_email:
                try:
                    token = social_account.socialtoken_set.first()
                    if token:
                        emails_res = requests.get(
                            'https://api.github.com/user/emails',
                            headers={
                                'Authorization': f'Bearer {token.token}',
                                'Accept': 'application/vnd.github.v3+json',
                            },
                            timeout=10,
                        )
                        if emails_res.status_code == 200:
                            emails = emails_res.json()
                            primary = next(
                                (e['email'] for e in emails if e.get('primary')),
                                None
                            )
                            if primary:
                                github_email = primary
                except Exception:
                    pass

            return Response({
                'connected': True,
                'github_username': github_username,
                'github_avatar': github_avatar,
                'github_email': github_email,
                'public_repos': public_repos,
            })
        except SocialAccount.DoesNotExist:
            return Response({'connected': False})


class GitHubDisconnectView(generics.GenericAPIView):
    """Disconnect GitHub from user's account"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            social_account = SocialAccount.objects.get(
                user=request.user,
                provider='github'
            )
            social_account.delete()
            return Response({'detail': 'GitHub disconnected successfully'})
        except SocialAccount.DoesNotExist:
            return Response(
                {'detail': 'GitHub not connected'},
                status=status.HTTP_400_BAD_REQUEST
            )


class GoogleOAuthConnectView(generics.GenericAPIView):
    """Create Django session and return Google OAuth connect URL"""
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        django_login(
            request, request.user,
            backend='django.contrib.auth.backends.ModelBackend'
        )

        frontend_url = settings.FRONTEND_URL
        next_url = request.data.get('next', f'{frontend_url}/profile')

        params = urlencode({'process': 'connect', 'next': next_url})
        connect_url = f'/accounts/google/login/?{params}'

        return Response({
            'url': request.build_absolute_uri(connect_url),
            'next': next_url,
        })


class GoogleStatusView(generics.GenericAPIView):
    """Check if the current user has Google connected via Allauth"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            social_account = SocialAccount.objects.get(
                user=request.user,
                provider='google'
            )
            extra_data = social_account.extra_data
            return Response({
                'connected': True,
                'google_email': extra_data.get('email', ''),
                'google_name': extra_data.get('name', ''),
                'google_picture': extra_data.get('picture', ''),
            })
        except SocialAccount.DoesNotExist:
            return Response({'connected': False})


class GoogleDisconnectView(generics.GenericAPIView):
    """Disconnect Google from user's account"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            social_account = SocialAccount.objects.get(
                user=request.user,
                provider='google'
            )
            social_account.delete()
            return Response({'detail': 'Google disconnected successfully'})
        except SocialAccount.DoesNotExist:
            return Response(
                {'detail': 'Google not connected'},
                status=status.HTTP_400_BAD_REQUEST
            )


class GitHubReposView(generics.GenericAPIView):
    """Fetch user's public repos from GitHub API"""
    permission_classes = [IsAuthenticated]
    throttle_classes = [GitHubReposThrottle]

    def get(self, request):
        try:
            social_account = SocialAccount.objects.get(
                user=request.user,
                provider='github'
            )
        except SocialAccount.DoesNotExist:
            return Response(
                {'detail': 'GitHub not connected', 'code': 'GITHUB_NOT_CONNECTED'},
                status=status.HTTP_400_BAD_REQUEST
            )

        access_token = social_account.socialtoken_set.first()
        if not access_token:
            return Response(
                {
                    'detail': 'GitHub token not found. Please reconnect.',
                    'code': 'TOKEN_NOT_FOUND',
                    'reconnect_url': request.build_absolute_uri('/api/github/connect/'),
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        headers = {
            'Authorization': f'Bearer {access_token.token}',
            'Accept': 'application/vnd.github.v3+json',
        }

        try:
            response = requests.get(
                'https://api.github.com/user/repos?per_page=100&sort=updated',
                headers=headers,
                timeout=10
            )
        except requests.exceptions.Timeout:
            logger.warning(f"GitHub API timeout for user {request.user.username}")
            return Response(
                {'detail': 'GitHub API timeout. Please try again.', 'code': 'GITHUB_TIMEOUT'},
                status=status.HTTP_504_GATEWAY_TIMEOUT
            )
        except requests.exceptions.ConnectionError as e:
            logger.warning(f"GitHub connection error for user {request.user.username}: {str(e)}")
            return Response(
                {'detail': 'Cannot reach GitHub. Check your connection.', 'code': 'GITHUB_UNREACHABLE'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        if response.status_code == 401:
            access_token.delete()
            logger.warning(f"GitHub token expired for user {request.user.username}")
            return Response(
                {
                    'detail': 'GitHub token expired. Please reconnect.',
                    'code': 'TOKEN_EXPIRED',
                    'reconnect_url': request.build_absolute_uri('/api/github/connect/'),
                },
                status=status.HTTP_401_UNAUTHORIZED
            )

        if response.status_code == 403:
            logger.warning(f"GitHub insufficient scope for user {request.user.username}")
            return Response(
                {
                    'detail': 'GitHub token missing required permissions. Please reconnect.',
                    'code': 'INSUFFICIENT_SCOPE',
                    'required_scopes': ['user:email', 'read:user', 'public_repo'],
                    'reconnect_url': request.build_absolute_uri('/api/github/connect/'),
                },
                status=status.HTTP_403_FORBIDDEN
            )

        if response.status_code != 200:
            logger.error(f"GitHub API error {response.status_code} for user {request.user.username}")
            return Response(
                {'detail': f'GitHub API error: {response.status_code}', 'code': 'GITHUB_API_ERROR'},
                status=response.status_code
            )

        repos = [
            {
                'id': repo['id'],
                'name': repo['name'],
                'full_name': repo['full_name'],
                'html_url': repo['html_url'],
                'description': repo['description'] or '',
                'language': repo['language'],
                'updated_at': repo['updated_at'],
            }
            for repo in response.json()
        ]
        return Response(repos)


class GitHubOAuthConnectView(generics.GenericAPIView):
    """Create Django session and return GitHub OAuth connect URL"""
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        django_login(
            request, request.user,
            backend='django.contrib.auth.backends.ModelBackend'
        )

        frontend_url = settings.FRONTEND_URL
        next_url = request.data.get('next', f'{frontend_url}/profile')

        params = urlencode({'process': 'connect', 'next': next_url})
        connect_url = f'/accounts/github/login/?{params}'

        return Response({
            'url': request.build_absolute_uri(connect_url),
            'next': next_url,
        })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([OGImageThrottle])
def fetch_og_image(request):
    """Fetch OG image from a URL"""
    url = request.data.get('url')
    if not url:
        return Response(
            {'detail': 'URL is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not is_safe_url(url):
        return Response({'og_image': '', 'title': ''})

    try:
        response = requests.get(url, timeout=10, headers={
            'User-Agent': 'Mozilla/5.0 (compatible; BrethrenHQ/1.0)'
        })

        if response.status_code != 200:
            return Response({'og_image': '', 'title': ''})

        soup = BeautifulSoup(response.text, 'html.parser')

        og_image = ''
        og_title = ''

        meta_og_image = soup.find('meta', property='og:image')
        if meta_og_image and meta_og_image.get('content'):
            og_image = meta_og_image['content']

        meta_og_title = soup.find('meta', property='og:title')
        if meta_og_title and meta_og_title.get('content'):
            og_title = meta_og_title['content']

        return Response({'og_image': og_image, 'title': og_title})

    except requests.exceptions.RequestException:
        return Response({'og_image': '', 'title': ''})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
@throttle_classes([ProxyThrottle])
def iframe_proxy(request):
    """Proxy a URL through the backend to bypass X-Frame-Options"""
    url = request.query_params.get('url')
    if not url:
        return Response({'detail': 'URL is required'}, status=400)

    if not url.startswith('https://'):
        return Response({'detail': 'Only HTTPS URLs are allowed'}, status=400)

    if not is_safe_url(url):
        return Response({'detail': 'URL blocked for security'}, status=400)

    try:
        res = requests.get(url, timeout=15, stream=True, headers={
            'User-Agent': 'Mozilla/5.0 (compatible; BrethrenHQ/1.0)',
        })

        if res.url != url and not is_safe_url(res.url):
            return Response({'detail': 'Redirect target blocked for security'}, status=400)

        if res.status_code >= 400:
            return Response({'detail': f'Upstream error: {res.status_code}'}, status=502)

        content = bytearray()
        for chunk in res.iter_content(chunk_size=65536):
            content.extend(chunk)
            if len(content) > 5 * 1024 * 1024:
                return Response({'detail': 'Response too large'}, status=502)

        response = HttpResponse(content=bytes(content), status=res.status_code)
        safe_headers = ['content-type', 'content-length', 'cache-control', 'etag', 'last-modified']
        for key, value in res.headers.items():
            if key.lower() in safe_headers:
                response[key] = value
        return response

    except requests.exceptions.Timeout:
        return Response({'detail': 'Connection timed out. The site took too long to respond.', 'error_type': 'timeout'}, status=504)
    except requests.exceptions.ConnectionError:
        return Response({'detail': 'Could not connect. Check that the site is online and the URL is correct.', 'error_type': 'connection_error'}, status=502)
    except requests.exceptions.SSLError:
        return Response({'detail': 'SSL error. The site has an invalid or misconfigured SSL certificate.', 'error_type': 'ssl_error'}, status=502)
    except requests.exceptions.TooManyRedirects:
        return Response({'detail': 'Too many redirects. The site might have a redirect loop.', 'error_type': 'redirect_error'}, status=502)
    except Exception as exc:
        logger.error(f"iframe_proxy error: {exc}")
        return Response({'detail': 'Failed to fetch URL'}, status=502)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
@throttle_classes([ProxyThrottle])
def check_url(request):
    """Check if a URL is reachable and return its status code"""
    url = request.query_params.get('url')
    if not url:
        return Response({'detail': 'URL is required'}, status=400)

    if not url.startswith('https://'):
        return Response({'detail': 'Only HTTPS URLs are allowed'}, status=400)

    if not is_safe_url(url):
        return Response({'detail': 'URL blocked for security', 'error_type': 'blocked'}, status=400)

    try:
        res = requests.get(url, timeout=10, stream=True, headers={
            'User-Agent': 'Mozilla/5.0 (compatible; BrethrenHQ/1.0)',
        })
        res.close()
        return Response({
            'reachable': True,
            'status_code': res.status_code,
            'content_type': res.headers.get('content-type', ''),
            'final_url': res.url,
        })
    except requests.exceptions.Timeout:
        return Response({'reachable': False, 'error_type': 'timeout', 'detail': 'Connection timed out'})
    except requests.exceptions.ConnectionError as e:
        reason = 'Could not connect'
        err_str = str(e).lower()
        if 'name does not resolve' in err_str or 'nodename nor servname' in err_str or 'getaddrinfo' in err_str:
            reason = 'DNS lookup failed — the domain does not exist'
        elif 'connection refused' in err_str:
            reason = 'Connection refused — the site is down or blocking requests'
        elif 'no route to host' in err_str:
            reason = 'No route to host — the server may be offline'
        return Response({'reachable': False, 'error_type': 'connection_error', 'detail': reason})
    except requests.exceptions.SSLError:
        return Response({'reachable': False, 'error_type': 'ssl_error', 'detail': 'SSL certificate error'})
    except requests.exceptions.TooManyRedirects:
        return Response({'reachable': False, 'error_type': 'redirect_error', 'detail': 'Too many redirects'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
@throttle_classes([ProxyThrottle])
def screenshot_preview(request):
    """Return a screenshot URL for a given website URL via Microlink API"""
    url = request.query_params.get('url')
    if not url:
        return Response({'detail': 'URL is required'}, status=400)

    if not url.startswith('https://'):
        return Response({'detail': 'Only HTTPS URLs are allowed'}, status=400)

    if not is_safe_url(url):
        return Response({'detail': 'URL blocked for security'}, status=400)

    try:
        params = urlencode({'url': url, 'screenshot': 'true', 'meta': 'false', 'overlay.browser': 'dark', 'waitUntil': 'load'})
        microlink_url = f'https://api.microlink.io/?{params}'
        res = requests.get(microlink_url, timeout=15)
        data = res.json()

        if data.get('status') == 'success' and data.get('data', {}).get('screenshot', {}).get('url'):
            screenshot = data['data']['screenshot']
            return Response({
                'screenshot_url': screenshot['url'],
                'width': screenshot.get('width'),
                'height': screenshot.get('height'),
            })

        return Response({'screenshot_url': None, 'detail': 'Could not generate screenshot'})

    except requests.exceptions.RequestException as e:
        logger.warning(f"Screenshot failed for {url}: {e}")
        return Response({'screenshot_url': None, 'detail': str(e)[:100]})

class OAuthTokenView(generics.GenericAPIView):
    """Exchange Django session (from allauth OAuth) for JWT tokens"""
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        user = request.user
        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
            }
        })


class SetPasswordView(generics.GenericAPIView):
    """Set a password for users who signed up via OAuth (no password yet)"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        password1 = request.data.get('password1', '')
        password2 = request.data.get('password2', '')

        if not password1 or not password2:
            return Response(
                {'detail': 'Both password fields are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if password1 != password2:
            return Response(
                {'detail': 'Passwords do not match'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if len(password1) < 8:
            return Response(
                {'detail': 'Password must be at least 8 characters'},
                status=status.HTTP_400_BAD_REQUEST
            )

        request.user.set_password(password1)
        request.user.save()

        refresh = RefreshToken.for_user(request.user)
        return Response({
            'detail': 'Password created successfully',
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        })


