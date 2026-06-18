import os
import re
import secrets
import logging
import requests
import threading
import concurrent.futures
from urllib.parse import urlencode
from datetime import datetime

from django.utils import timezone
from django.views import View
from django.contrib.auth.models import User
from rest_framework import status, generics
from rest_framework.authentication import SessionAuthentication
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.http import HttpResponseRedirect

from .models import FigmaToken, FigmaFile

logger = logging.getLogger(__name__)

# ─── Config ───────────────────────────────────────────────────────────────────

FIGMA_CLIENT_ID     = os.environ.get('FIGMA_CLIENT_ID', '')
FIGMA_CLIENT_SECRET = os.environ.get('FIGMA_CLIENT_SECRET', '')
FIGMA_REDIRECT_URI  = os.environ.get(
    'FIGMA_REDIRECT_URI',
    'https://brethrenhq.xyz/api/figma/callback/'
)

FIGMA_AUTH_URL  = 'https://www.figma.com/oauth'
FIGMA_TOKEN_URL = 'https://api.figma.com/v1/oauth/token'
FIGMA_API_BASE  = 'https://api.figma.com/v1'

FRONTEND_PROFILE_URL = os.environ.get(
    'FRONTEND_URL',
    'https://brethrenhq.xyz'
)


# ─── Helpers ──────────────────────────────────────────────────────────────────

def figma_headers(access_token):
    return {
        'Authorization': f'Bearer {access_token}',
        'X-FIGMA-TOKEN': access_token,
    }


def parse_figma_date(date_str):
    if not date_str:
        return None
    try:
        return datetime.fromisoformat(date_str.replace('Z', '+00:00'))
    except (ValueError, AttributeError):
        return None


def count_components(file_data):
    count = 0
    components = file_data.get('components', {})
    if isinstance(components, dict):
        count = len(components)
    return count


def count_pages(file_data):
    document = file_data.get('document', {})
    children = document.get('children', [])
    return len([c for c in children if c.get('type') == 'CANVAS'])


# ─── Token refresh helper ────────────────────────────────────────────────────

def get_valid_token(user):
    """Get a fresh Figma access token, refreshing if necessary"""
    try:
        token = FigmaToken.objects.get(user=user)
    except FigmaToken.DoesNotExist:
        return None

    refresh_token = token.get_refresh_token()
    if token.expires_in and refresh_token:
        age = (timezone.now() - token.updated_at).total_seconds()
        if age >= token.expires_in - 300:  # refresh if <5min left
            try:
                res = requests.post(
                    FIGMA_TOKEN_URL,
                    data={
                        'client_id':     FIGMA_CLIENT_ID,
                        'client_secret': FIGMA_CLIENT_SECRET,
                        'refresh_token': refresh_token,
                        'grant_type':    'refresh_token',
                    },
                    headers={'Content-Type': 'application/x-www-form-urlencoded'},
                    timeout=15,
                )
                if res.status_code == 200:
                    data = res.json()
                    new_access_token = data.get('access_token')
                    if new_access_token:
                        token.access_token = new_access_token
                    new_refresh_token = data.get('refresh_token')
                    if new_refresh_token:
                        token.refresh_token = new_refresh_token
                    new_expires_in = data.get('expires_in')
                    if new_expires_in:
                        token.expires_in = new_expires_in
                    if new_access_token or new_refresh_token or new_expires_in:
                        token.save()
                    logger.info(f"Refreshed Figma token for {user.username}")
                else:
                    logger.warning(f"Figma token refresh failed: {res.status_code}")
                    return None
            except Exception as exc:
                logger.error(f"Figma token refresh exception: {exc}")
                return None

    return token.get_access_token()


def _force_refresh_token(user):
    """Force-refresh the Figma token regardless of local expiry.
    Returns new access token string or None."""
    try:
        token = FigmaToken.objects.get(user=user)
    except FigmaToken.DoesNotExist:
        return None
    refresh_token = token.get_refresh_token()
    if not refresh_token:
        return None
    try:
        res = requests.post(
            FIGMA_TOKEN_URL,
            data={
                'client_id':     FIGMA_CLIENT_ID,
                'client_secret': FIGMA_CLIENT_SECRET,
                'refresh_token': refresh_token,
                'grant_type':    'refresh_token',
            },
            headers={'Content-Type': 'application/x-www-form-urlencoded'},
            timeout=15,
        )
        if res.status_code == 200:
            data = res.json()
            if data.get('access_token'):
                token.access_token = data['access_token']
            if data.get('refresh_token'):
                token.refresh_token = data['refresh_token']
            if data.get('expires_in'):
                token.expires_in = data['expires_in']
            token.save()
            logger.info(f"Force-refreshed Figma token for {user.username}")
            return token.get_access_token()
        else:
            logger.warning(f"Force-refresh failed for {user.username}: {res.status_code}")
    except Exception as exc:
        logger.error(f"Force-refresh exception for {user.username}: {exc}")
    return None


# ─── Step 1: Generate OAuth URL ───────────────────────────────────────────────

class FigmaConnectView(generics.GenericAPIView):
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not FIGMA_CLIENT_ID:
            return Response(
                {'detail': 'Figma OAuth not configured'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        oauth_state = secrets.token_hex(16)
        request.session['figma_oauth_state'] = oauth_state
        request.session['figma_oauth_user_id'] = request.user.id

        params = urlencode({
            'client_id':     FIGMA_CLIENT_ID,
            'redirect_uri':  FIGMA_REDIRECT_URI,
            'scope':         'file_content:read file_metadata:read projects:read current_user:read',
            'state':         oauth_state,
            'response_type': 'code',
        })
        url = f"{FIGMA_AUTH_URL}?{params}"
        return Response({'url': url})


# ─── Step 2: OAuth Callback ───────────────────────────────────────────────────

class FigmaCallbackView(View):
    """Figma OAuth callback - exchanges code for token, redirects to profile"""

    def get(self, request):
        code  = request.GET.get('code')
        state = request.GET.get('state')
        error = request.GET.get('error')
        logger.info(f"Figma callback received: code={'SET' if code else 'MISSING'}, state={state}, error={error}")

        if error:
            return HttpResponseRedirect(
                f"{FRONTEND_PROFILE_URL}?figma_error={error}"
            )

        if not code or not state:
            return HttpResponseRedirect(
                f"{FRONTEND_PROFILE_URL}?figma_error=missing_params"
            )

        expected_state = request.session.pop('figma_oauth_state', None)
        if not expected_state or state != expected_state:
            logger.warning(f"OAuth state mismatch: got {state}, expected {expected_state}")
            return HttpResponseRedirect(
                f"{FRONTEND_PROFILE_URL}?figma_error=invalid_state"
            )

        try:
            import base64
            credentials = base64.b64encode(
                f'{FIGMA_CLIENT_ID}:{FIGMA_CLIENT_SECRET}'.encode()
            ).decode()
            token_res = requests.post(
                FIGMA_TOKEN_URL,
                data={
                    'redirect_uri':  FIGMA_REDIRECT_URI,
                    'code':          code,
                    'grant_type':    'authorization_code',
                },
                headers={
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': f'Basic {credentials}',
                },
                timeout=15,
            )
            logger.info(f"Token exchange response: {token_res.status_code}")
            if token_res.status_code != 200:
                logger.error(f"Token exchange failed: {token_res.text}")
                return HttpResponseRedirect(
                    f"{FRONTEND_PROFILE_URL}?figma_error=exchange_{token_res.status_code}"
                )
            token_data = token_res.json()
        except Exception as exc:
            logger.error(f"Token exchange exception: {exc}")
            return HttpResponseRedirect(
                f"{FRONTEND_PROFILE_URL}?figma_error=token_exchange_failed"
            )

        if 'access_token' not in token_data:
            logger.error(f"No access_token in response: {token_data}")
            return HttpResponseRedirect(
                f"{FRONTEND_PROFILE_URL}?figma_error=no_token"
            )

        access_token  = token_data['access_token']
        refresh_token = token_data.get('refresh_token', '')
        expires_in    = token_data.get('expires_in')
        token_type    = token_data.get('token_type', 'Bearer')

        figma_user_id  = ''
        figma_email    = ''
        figma_handle   = ''
        figma_avatar   = ''
        try:
            me_res = requests.get(
                f"{FIGMA_API_BASE}/me",
                headers=figma_headers(access_token),
                timeout=10,
            )
            if me_res.status_code == 200:
                me = me_res.json()
                figma_user_id = me.get('id', '')
                figma_email   = me.get('email', '')
                figma_handle  = me.get('handle', '')
                figma_avatar  = me.get('img_url', '')
            else:
                logger.warning(f"GET /v1/me returned {me_res.status_code}")
        except Exception as exc:
            logger.warning(f"Failed to fetch Figma user info: {exc}")

        user_id = request.session.pop('figma_oauth_user_id', None)
        if not user_id:
            logger.error("No figma_oauth_user_id in session")
            return HttpResponseRedirect(
                f"{FRONTEND_PROFILE_URL}?figma_error=session_expired"
            )
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            logger.error(f"User not found for id={user_id}")
            return HttpResponseRedirect(
                f"{FRONTEND_PROFILE_URL}?figma_error=user_not_found"
            )

        figma_token, _ = FigmaToken.objects.get_or_create(user=user)
        figma_token.access_token = access_token
        figma_token.refresh_token = refresh_token
        figma_token.token_type = token_type
        figma_token.expires_in = expires_in
        figma_token.figma_user_id = figma_user_id
        figma_token.figma_email = figma_email
        figma_token.figma_handle = figma_handle
        figma_token.figma_avatar_url = figma_avatar
        figma_token.save()

        redirect_url = f"{FRONTEND_PROFILE_URL}/profile/{user.username}?figma_connected=true"
        logger.info(f"Figma callback success, redirecting to: {redirect_url}")
        return HttpResponseRedirect(redirect_url)


# ─── Step 3: Check Status ─────────────────────────────────────────────────────

class FigmaStatusView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            token = FigmaToken.objects.get(user=request.user)
            return Response({
                'connected':      True,
                'figma_handle':   token.figma_handle,
                'figma_email':    token.figma_email,
                'figma_avatar':   token.figma_avatar_url,
                'figma_user_id':  token.figma_user_id,
            })
        except FigmaToken.DoesNotExist:
            pass

        try:
            from allauth.socialaccount.models import SocialAccount
            sa = SocialAccount.objects.get(user=request.user, provider='figma')
            extra = sa.extra_data or {}
            return Response({
                'connected':      True,
                'figma_handle':   extra.get('handle', extra.get('username', '')),
                'figma_email':    extra.get('email', ''),
                'figma_avatar':   extra.get('image_url', extra.get('avatar_url', '')),
                'figma_user_id':  extra.get('id', ''),
            })
        except SocialAccount.DoesNotExist:
            return Response({'connected': False})


# ─── Step 4: Disconnect ───────────────────────────────────────────────────────

class FigmaDisconnectView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        deleted = False
        try:
            token = FigmaToken.objects.get(user=request.user)
            token.delete()
            deleted = True
        except FigmaToken.DoesNotExist:
            pass

        try:
            from allauth.socialaccount.models import SocialAccount
            sa = SocialAccount.objects.get(user=request.user, provider='figma')
            sa.delete()
            deleted = True
        except SocialAccount.DoesNotExist:
            pass

        if deleted:
            return Response({'detail': 'Figma disconnected successfully'})
        return Response(
            {'detail': 'Figma not connected'},
            status=status.HTTP_400_BAD_REQUEST
        )


# ─── Step 5: Fetch Figma Files from API ───────────────────────────────────────

class FigmaFilesView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        access_token = get_valid_token(request.user)
        if not access_token:
            return Response(
                {'detail': 'Figma not connected'},
                status=status.HTTP_400_BAD_REQUEST
            )

        headers = figma_headers(access_token)
        me_data = {}
        teams_list = []
        files = []
        files_lock = threading.Lock()

        # Get user info (includes teams if available)
        try:
            me_res = requests.get(
                f"{FIGMA_API_BASE}/me",
                headers=headers,
                timeout=10,
            )
            # If 401, force-refresh and retry once
            if me_res.status_code == 401:
                fresh = _force_refresh_token(request.user)
                if fresh:
                    headers = figma_headers(fresh)
                    me_res = requests.get(
                        f"{FIGMA_API_BASE}/me",
                        headers=headers,
                        timeout=10,
                    )
            if me_res.status_code == 200:
                me_data = me_res.json()
                teams_list = me_data.get('teams', [])
            elif me_res.status_code == 401:
                return Response(
                    {'detail': 'Figma token expired. Please disconnect and reconnect Figma in Settings > Connected Apps.'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
        except Exception as exc:
            logger.warning(f"Failed to fetch Figma user info: {exc}")
            teams_list = []

        if not isinstance(teams_list, list):
            teams_list = []

        def fetch_team_projects(team):
            team_id = team.get('id', '')
            team_name = team.get('name', '')
            if not team_id:
                return
            try:
                projects_res = requests.get(
                    f"{FIGMA_API_BASE}/teams/{team_id}/projects",
                    headers=headers,
                    timeout=15,
                )
                if projects_res.status_code != 200:
                    return
                projects = projects_res.json().get('projects', [])
                with concurrent.futures.ThreadPoolExecutor(max_workers=5) as proj_executor:
                    proj_futures = []
                    for proj in projects:
                        proj_id = proj.get('id', '')
                        proj_name = proj.get('name', '')
                        if not proj_id:
                            continue
                        proj_futures.append(
                            proj_executor.submit(fetch_project_files, proj_id, proj_name, team_name, headers)
                        )
                    for future in concurrent.futures.as_completed(proj_futures):
                        result = future.result()
                        if result:
                            with files_lock:
                                files.extend(result)
            except Exception as exc:
                logger.warning(f"Failed to process team {team_id}: {exc}")

        def fetch_project_files(proj_id, proj_name, team_name, headers):
            result = []
            try:
                pfiles_res = requests.get(
                    f"{FIGMA_API_BASE}/projects/{proj_id}/files",
                    headers=headers,
                    timeout=15,
                )
                if pfiles_res.status_code == 200:
                    for f in pfiles_res.json().get('files', []):
                        result.append({
                            'file_key':      f.get('key', ''),
                            'file_name':     f.get('name', 'Untitled'),
                            'thumbnail_url': f.get('thumbnail_url', ''),
                            'figma_url':     f"https://www.figma.com/file/{f.get('key', '')}",
                            'last_modified': f.get('last_modified', ''),
                            'team_name':     team_name,
                            'project_name':  proj_name,
                        })
            except Exception as exc:
                logger.warning(f"Failed to fetch project {proj_id} files: {exc}")
            return result

        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as team_executor:
            team_futures = [team_executor.submit(fetch_team_projects, team) for team in teams_list]
            concurrent.futures.wait(team_futures)

        seen = set()
        unique_files = []
        for f in files:
            if f['file_key'] not in seen:
                seen.add(f['file_key'])
                unique_files.append(f)

        has_teams = bool(teams_list)

        return Response({
            'files': unique_files,
            'has_teams': has_teams,
        })


# ─── Step 6: Get Detailed File Info ───────────────────────────────────────────

class FigmaFileDetailView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        file_key = request.query_params.get('file_key')
        if not file_key:
            return Response(
                {'detail': 'file_key is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        access_token = get_valid_token(request.user)
        if not access_token:
            return Response(
                {'detail': 'Figma not connected'},
                status=status.HTTP_400_BAD_REQUEST
            )

        headers = figma_headers(access_token)

        try:
            res = requests.get(
                f"{FIGMA_API_BASE}/files/{file_key}",
                headers=headers,
                params={'depth': 1},
                timeout=20,
            )
            if res.status_code != 200:
                return Response(
                    {'detail': 'Failed to fetch file details'},
                    status=res.status_code
                )
            data = res.json()
            return Response({
                'pages_count':      count_pages(data),
                'components_count': count_components(data),
                'file_name':        data.get('name', ''),
                'last_modified':    data.get('lastModified', ''),
                'version':          data.get('version', ''),
            })
        except Exception:
            return Response({'detail': 'Failed to fetch file details'}, status=500)


# ─── Step 7: Validate a Figma URL / file_key ──────────────────────────────────

class FigmaFileValidateView(generics.GenericAPIView):
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        url_or_key = request.data.get('url', '').strip()
        if not url_or_key:
            return Response(
                {'detail': 'url_or_key is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Extract file_key from URL if needed
        if url_or_key.startswith('http'):
            m = re.search(r'/(?:file|board|design)/([a-zA-Z0-9_-]+)', url_or_key)
            if not m:
                return Response(
                    {'detail': 'Invalid Figma URL. Supported formats: https://www.figma.com/file/KEY/name, /board/KEY/name, or /design/KEY/name'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            file_key = m.group(1)
        else:
            file_key = url_or_key

        access_token = get_valid_token(request.user)
        if not access_token:
            return Response(
                {'detail': 'Figma not connected'},
                status=status.HTTP_400_BAD_REQUEST
            )

        headers = figma_headers(access_token)

        try:
            res = requests.get(
                f"{FIGMA_API_BASE}/files/{file_key}/meta",
                headers=headers,
                timeout=15,
            )
            # If 401, force-refresh token and retry once
            if res.status_code == 401:
                fresh = _force_refresh_token(request.user)
                if fresh:
                    headers = figma_headers(fresh)
                    res = requests.get(
                        f"{FIGMA_API_BASE}/files/{file_key}/meta",
                        headers=headers,
                        timeout=15,
                    )
            if res.status_code == 200:
                meta = res.json()

                # Fetch pages, frames, and thumbnails (depth=2)
                first_page_id = None
                pages_data = []
                all_frame_ids = []
                try:
                    detail_res = requests.get(
                        f"{FIGMA_API_BASE}/files/{file_key}",
                        headers=headers,
                        params={'depth': 2},
                        timeout=15,
                    )
                    if detail_res.status_code == 200:
                        doc = detail_res.json().get('document', {})
                        canvas_pages = [c for c in doc.get('children', []) if c.get('type') == 'CANVAS']
                        for page in canvas_pages:
                            page_id = page.get('id')
                            frames = [
                                {'node_id': child['id'], 'name': child.get('name', 'Untitled')}
                                for child in page.get('children', [])
                                if child.get('type') in ('FRAME', 'COMPONENT', 'COMPONENT_SET', 'SECTION')
                            ]
                            pages_data.append({
                                'node_id': page_id,
                                'name': page.get('name', 'Untitled'),
                                'frames': frames,
                            })
                            for f in frames:
                                all_frame_ids.append(f['node_id'])
                            if first_page_id is None:
                                first_page_id = page_id
                except Exception:
                    pass

                # Batch export thumbnails for all frames (scale=1 for picker)
                frame_thumbnails = {}
                if all_frame_ids:
                    try:
                        ids_param = ','.join(all_frame_ids[:50])
                        img_res = requests.get(
                            f"{FIGMA_API_BASE}/images/{file_key}",
                            headers=headers,
                            params={'ids': ids_param, 'format': 'png', 'scale': 1},
                            timeout=20,
                        )
                        if img_res.status_code == 200:
                            frame_thumbnails = img_res.json().get('images', {})
                    except Exception:
                        pass

                # Attach thumbnails to frames
                for page in pages_data:
                    for frame in page['frames']:
                        frame['image_url'] = frame_thumbnails.get(frame['node_id'], '') or ''

                return Response({
                    'file_key':       file_key,
                    'file_name':      meta.get('name', 'Untitled'),
                    'thumbnail_url':  meta.get('thumbnailUrl', '') or meta.get('thumbnail_url', ''),
                    'figma_url':      f"https://www.figma.com/file/{file_key}",
                    'last_modified':  meta.get('last_modified', ''),
                    'first_page_id':  first_page_id,
                    'pages':          pages_data,
                })
            elif res.status_code == 404:
                return Response(
                    {'detail': 'File not found. Check the file key or URL.'},
                    status=status.HTTP_404_NOT_FOUND
                )
            elif res.status_code == 401:
                return Response(
                    {'detail': 'Figma token expired. Please disconnect and reconnect Figma in Settings > Connected Apps.'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            return Response(
                {'detail': f'Figma API error: {res.status_code}'},
                status=res.status_code
            )
        except requests.RequestException:
            return Response(
                {'detail': 'Failed to reach Figma API'},
                status=status.HTTP_502_BAD_GATEWAY
            )


# ─── Step 7b: Export Frame as High-Res Image ─────────────────────────────────

class FigmaExportImageView(generics.GenericAPIView):
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        file_key = request.data.get('file_key', '').strip()
        node_id = request.data.get('node_id', '').strip()

        if not file_key or not node_id:
            return Response(
                {'detail': 'file_key and node_id are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        access_token = get_valid_token(request.user)
        if not access_token:
            return Response(
                {'detail': 'Figma not connected'},
                status=status.HTTP_400_BAD_REQUEST
            )

        headers = figma_headers(access_token)

        try:
            res = requests.get(
                f"{FIGMA_API_BASE}/images/{file_key}",
                headers=headers,
                params={'ids': node_id, 'format': 'png', 'scale': 2},
                timeout=20,
            )
            if res.status_code == 401:
                fresh = _force_refresh_token(request.user)
                if fresh:
                    headers = figma_headers(fresh)
                    res = requests.get(
                        f"{FIGMA_API_BASE}/images/{file_key}",
                        headers=headers,
                        params={'ids': node_id, 'format': 'png', 'scale': 2},
                        timeout=20,
                    )
            if res.status_code == 200:
                images = res.json().get('images', {})
                image_url = images.get(node_id, '')
                if image_url:
                    return Response({'image_url': image_url})
                return Response(
                    {'detail': 'Failed to export image for this frame'},
                    status=status.HTTP_502_BAD_GATEWAY
                )
            return Response(
                {'detail': f'Figma API error: {res.status_code}'},
                status=res.status_code
            )
        except requests.RequestException:
            return Response(
                {'detail': 'Failed to reach Figma API'},
                status=status.HTTP_502_BAD_GATEWAY
            )


# ─── Step 8: Import Selected Files ────────────────────────────────────────────

class FigmaImportView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        files = request.data.get('files', [])
        if not files or not isinstance(files, list):
            return Response(
                {'detail': 'files must be a non-empty list'},
                status=status.HTTP_400_BAD_REQUEST
            )

        access_token = get_valid_token(request.user)
        if not access_token:
            return Response(
                {'detail': 'Figma not connected'},
                status=status.HTTP_400_BAD_REQUEST
            )

        imported = []
        headers = figma_headers(access_token)

        for file_data in files:
            if not isinstance(file_data, dict):
                logger.warning(f"Skipping non-dict entry in files list: {type(file_data).__name__}")
                continue
            file_key  = file_data.get('file_key', '')
            file_name = file_data.get('file_name', 'Untitled')

            if not file_key:
                continue

            pages_count      = None
            components_count = None
            try:
                detail_res = requests.get(
                    f"{FIGMA_API_BASE}/files/{file_key}",
                    headers=headers,
                    params={'depth': 1},
                    timeout=15,
                )
                # If 401, force-refresh and retry once
                if detail_res.status_code == 401:
                    fresh = _force_refresh_token(request.user)
                    if fresh:
                        headers = figma_headers(fresh)
                        detail_res = requests.get(
                            f"{FIGMA_API_BASE}/files/{file_key}",
                            headers=headers,
                            params={'depth': 1},
                            timeout=15,
                        )
                if detail_res.status_code == 200:
                    detail_data      = detail_res.json()
                    pages_count      = count_pages(detail_data)
                    components_count = count_components(detail_data)
            except Exception:
                pass

            figma_file, created = FigmaFile.objects.update_or_create(
                owner=request.user,
                file_key=file_key,
                defaults={
                    'file_name':         file_name,
                    'thumbnail_url':     file_data.get('thumbnail_url', ''),
                    'figma_url':         file_data.get('figma_url', f"https://www.figma.com/file/{file_key}"),
                    'last_modified':     parse_figma_date(file_data.get('last_modified')),
                    'pages_count':       pages_count,
                    'components_count':  components_count,
                    'team_name':         file_data.get('team_name', ''),
                    'project_name':      file_data.get('project_name', ''),
                    'is_public':         True,
                }
            )
            imported.append({
                'id':               figma_file.id,
                'file_key':         figma_file.file_key,
                'file_name':        figma_file.file_name,
                'thumbnail_url':    figma_file.thumbnail_url,
                'figma_url':        figma_file.figma_url,
                'pages_count':      figma_file.pages_count,
                'components_count': figma_file.components_count,
                'team_name':        figma_file.team_name,
                'project_name':     figma_file.project_name,
                'created':          created,
            })

        return Response({
            'imported': len(imported),
            'files':    imported,
        }, status=status.HTTP_201_CREATED)


# ─── Step 9: List Imported Files ──────────────────────────────────────────────

class FigmaImportedFilesView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        figma_files = FigmaFile.objects.filter(
            owner=request.user
        ).order_by('-last_modified', '-created_at')

        data = [
            {
                'id':               f.id,
                'file_key':         f.file_key,
                'file_name':        f.file_name,
                'thumbnail_url':    f.thumbnail_url,
                'figma_url':        f.figma_url,
                'last_modified':    f.last_modified,
                'pages_count':      f.pages_count,
                'components_count': f.components_count,
                'team_name':        f.team_name,
                'project_name':     f.project_name,
                'description':      f.description,
                'is_public':        f.is_public,
                'created_at':       f.created_at,
            }
            for f in figma_files
        ]
        return Response(data)


# ─── Step 10: Delete Imported File ────────────────────────────────────────────

class FigmaDeleteFileView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, file_id):
        try:
            figma_file = FigmaFile.objects.get(
                id=file_id,
                owner=request.user
            )
            figma_file.delete()
            return Response({'detail': 'File removed from profile'})
        except FigmaFile.DoesNotExist:
            return Response(
                {'detail': 'File not found'},
                status=status.HTTP_404_NOT_FOUND
            )


# ─── Step 11: Update File Visibility ──────────────────────────────────────────

class FigmaTogglePublicView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, file_id):
        try:
            figma_file = FigmaFile.objects.get(
                id=file_id,
                owner=request.user
            )
            figma_file.is_public = not figma_file.is_public
            figma_file.save()
            return Response({
                'id':        figma_file.id,
                'is_public': figma_file.is_public,
            })
        except FigmaFile.DoesNotExist:
            return Response(
                {'detail': 'File not found'},
                status=status.HTTP_404_NOT_FOUND
            )
