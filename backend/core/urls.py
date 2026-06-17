"""
URL configuration for core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.conf import settings
from django.contrib import admin
from django.urls import path, include, re_path
from django.conf.urls.static import static

from . import views

urlpatterns = [
    # Allauth OAuth (must be before api/ to avoid downstream conflicts)
    path('accounts/', include('allauth.urls')),

    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]

# Serve static/media files in development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Catch-all: serve SPA index.html for frontend routes (production)
# Exclude /accounts/, /admin/ so allauth and Django admin always get first chance
urlpatterns += [
    re_path(r'^(?!api/|accounts/|admin/).*$', views.spa_view, name='spa'),
]

import logging
import os

logger = logging.getLogger(__name__)
try:
    from allauth.socialaccount import providers as _prov
    _reg = [_p.id for _p in _prov.registry.get_class_list()]
    logger.info("allauth registered social providers: %s", _reg)
    for _name in ('google', 'figma', 'github'):
        if _name not in _reg:
            logger.warning("Provider '%s' is NOT registered", _name)
except Exception as exc:
    logger.error("Failed to check allauth providers: %s", exc)

try:
    from allauth.socialaccount.models import SocialApp
    from django.contrib.sites.models import Site

    _provider_env_map = {
        'google': ('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'Google'),
        'github': ('GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'GitHub'),
        'figma': ('FIGMA_CLIENT_ID', 'FIGMA_CLIENT_SECRET', 'Figma'),
    }
    _site = Site.objects.get_current()
    for _provider, (_id_var, _secret_var, _name) in _provider_env_map.items():
        _cid = os.environ.get(_id_var, '')
        if not _cid:
            continue
        _app, _created = SocialApp.objects.update_or_create(
            provider=_provider,
            defaults={
                'name': _name,
                'client_id': _cid,
                'secret': os.environ.get(_secret_var, ''),
            },
        )
        _app.sites.add(_site)
        if _created:
            logger.info("Created SocialApp for %s", _provider)
except Exception as exc:
    logger.error("Failed to ensure SocialApp entries: %s", exc)
