from allauth.socialaccount.providers.figma.views import FigmaOAuth2Adapter


class FixedFigmaOAuth2Adapter(FigmaOAuth2Adapter):
    access_token_url = "https://api.figma.com/v1/oauth/token"
    basic_auth = True
