from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    ProfileViewSet, ProjectViewSet,
    GitHubStatusView, GitHubDisconnectView, GitHubReposView,
    GitHubOAuthConnectView, AvatarUploadView, ThumbnailUploadView,
    fetch_og_image, iframe_proxy, check_url, screenshot_preview, OAuthTokenView,
    GoogleStatusView, GoogleDisconnectView, GoogleOAuthConnectView,
    SetPasswordView,
)
from . import figma_views

router = DefaultRouter()
router.register(r'profiles', ProfileViewSet, basename='profile')
router.register(r'projects', ProjectViewSet, basename='project')

urlpatterns = [
    path('auth/', include('dj_rest_auth.urls')),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/oauth/token/', OAuthTokenView.as_view(), name='oauth-token'),
    path('auth/password/set/', SetPasswordView.as_view(), name='set-password'),

    # GitHub Integration
    path('github/status/', GitHubStatusView.as_view(), name='github-status'),
    path('github/connect/', GitHubOAuthConnectView.as_view(), name='github-connect'),
    path('github/disconnect/', GitHubDisconnectView.as_view(), name='github-disconnect'),
    path('github/repos/', GitHubReposView.as_view(), name='github-repos'),

    # Google Integration
    path('google/connect/', GoogleOAuthConnectView.as_view(), name='google-connect'),
    path('google/status/', GoogleStatusView.as_view(), name='google-status'),
    path('google/disconnect/', GoogleDisconnectView.as_view(), name='google-disconnect'),

    # Preview (OG Image, iframe proxy, screenshot)
    path('preview/og-image/', fetch_og_image, name='og-image'),
    path('preview/iframe/', iframe_proxy, name='iframe-proxy'),
    path('preview/check/', check_url, name='check-url'),
    path('preview/screenshot/', screenshot_preview, name='screenshot-preview'),

    # Figma Integration
    path('figma/connect/',                   figma_views.FigmaConnectView.as_view(),            name='figma-connect'),
    path('figma/callback/',                  figma_views.FigmaCallbackView.as_view(),           name='figma-callback'),
    path('figma/status/',                    figma_views.FigmaStatusView.as_view(),             name='figma-status'),
    path('figma/disconnect/',                figma_views.FigmaDisconnectView.as_view(),         name='figma-disconnect'),
    path('figma/files/',                     figma_views.FigmaFilesView.as_view(),              name='figma-files'),
    path('figma/files/detail/',              figma_views.FigmaFileDetailView.as_view(),         name='figma-file-detail'),
    path('figma/files/validate/',            figma_views.FigmaFileValidateView.as_view(),       name='figma-file-validate'),
    path('figma/files/export-image/',        figma_views.FigmaExportImageView.as_view(),        name='figma-export-image'),
    path('figma/files/import/',              figma_views.FigmaImportView.as_view(),             name='figma-import'),
    path('figma/imported/',                  figma_views.FigmaImportedFilesView.as_view(),      name='figma-imported'),
    path('figma/imported/<int:file_id>/',    figma_views.FigmaDeleteFileView.as_view(),         name='figma-delete-file'),
    path('figma/imported/<int:file_id>/toggle/', figma_views.FigmaTogglePublicView.as_view(),  name='figma-toggle-public'),

    # File Upload
    path('upload/avatar/', AvatarUploadView.as_view(), name='upload-avatar'),
    path('upload/thumbnail/', ThumbnailUploadView.as_view(), name='upload-thumbnail'),

    path('', include(router.urls)),
]
