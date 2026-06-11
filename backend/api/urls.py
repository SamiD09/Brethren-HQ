from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    ProfileViewSet, ProjectViewSet,
    GitHubStatusView, GitHubDisconnectView, GitHubReposView,
    GitHubOAuthConnectView, AvatarUploadView,
    fetch_og_image,
)

router = DefaultRouter()
router.register(r'profiles', ProfileViewSet, basename='profile')
router.register(r'projects', ProjectViewSet, basename='project')

urlpatterns = [
    path('auth/', include('dj_rest_auth.urls')),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # GitHub Integration
    path('github/status/', GitHubStatusView.as_view(), name='github-status'),
    path('github/connect/', GitHubOAuthConnectView.as_view(), name='github-connect'),
    path('github/disconnect/', GitHubDisconnectView.as_view(), name='github-disconnect'),
    path('github/repos/', GitHubReposView.as_view(), name='github-repos'),

    # OG Image Preview
    path('preview/og-image/', fetch_og_image, name='og-image'),

    # File Upload
    path('upload/avatar/', AvatarUploadView.as_view(), name='upload-avatar'),

    path('', include(router.urls)),
]
