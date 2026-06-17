import logging
from urllib.parse import quote

from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from allauth.core.exceptions import ImmediateHttpResponse
from django.conf import settings
from django.shortcuts import redirect

logger = logging.getLogger(__name__)


class AuthorizedEmailAdapter(DefaultSocialAccountAdapter):
    """Restrict OAuth login to authorized emails only and auto-create profiles."""

    def pre_social_login(self, request, sociallogin):
        from .models import AuthorizedEmail

        email = sociallogin.user.email
        if not email:
            return

        if not AuthorizedEmail.objects.filter(email__iexact=email).exists():
            frontend = getattr(settings, 'FRONTEND_URL', 'https://brethrenhq.xyz')
            encoded_email = quote(email)
            raise ImmediateHttpResponse(
                redirect(f'{frontend}/access-denied?email={encoded_email}')
            )

    def populate_user(self, request, sociallogin, data):
        user = super().populate_user(request, sociallogin, data)
        from .models import Profile
        Profile.objects.get_or_create(user=user)
        return user
