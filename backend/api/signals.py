from django.db.models.signals import post_save
from django.dispatch import receiver
from allauth.socialaccount.models import SocialAccount
from .models import Profile


@receiver(post_save, sender=SocialAccount)
def sync_github_to_profile(sender, instance, created, **kwargs):
    if instance.provider != 'github':
        return
    extra = instance.extra_data or {}
    user = instance.user
    updated = False

    if extra.get('email') and not user.email:
        user.email = extra['email']
        updated = True
    if extra.get('login') and not user.first_name:
        user.first_name = extra.get('name', '') or extra.get('login', '')
        updated = True
    if updated:
        user.save(update_fields=['email', 'first_name'])

    profile, _ = Profile.objects.get_or_create(user=user)
    github_login = extra.get('login', '')
    if github_login and not profile.github_url:
        profile.github_url = f'https://github.com/{github_login}'
        profile.save(update_fields=['github_url'])
