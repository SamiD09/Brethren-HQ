from allauth.socialaccount.providers.figma.views import FigmaOAuth2Adapter
from allauth.socialaccount.providers.oauth2.views import OAuth2CallbackView, OAuth2LoginView


class FixedFigmaOAuth2Adapter(FigmaOAuth2Adapter):
    access_token_url = "https://api.figma.com/v1/oauth/token"
    basic_auth = True


# Monkey-patch allauth's Figma views to use our fixed adapter.
# allauth hardcodes FigmaOAuth2Adapter at import time when defining
# oauth2_callback and oauth2_login. The SOCIALACCOUNT_PROVIDERS ADAPTER
# setting does NOT override this. We must replace the module-level
# variables so that when allauth resolves its URL patterns, it picks
# up our fixed adapter.
import allauth.socialaccount.providers.figma.views as _figma_views
_figma_views.oauth2_callback = OAuth2CallbackView.adapter_view(FixedFigmaOAuth2Adapter)
_figma_views.oauth2_login = OAuth2LoginView.adapter_view(FixedFigmaOAuth2Adapter)
