import logging
from django.db.models.signals import post_save
from django.dispatch import receiver
from allauth.socialaccount.models import SocialAccount
from .models import Profile

logger = logging.getLogger(__name__)


@receiver(post_save, sender=SocialAccount)
def sync_social_to_profile(sender, instance, created, **kwargs):
    """Auto-create profile and sync data from any OAuth provider."""
    try:
        extra = instance.extra_data or {}
        user = instance.user
        updated = False

        # Sync email from any provider
        email = extra.get('email') or extra.get('Email')
        if email and not user.email:
            user.email = email
            updated = True

        # Sync name from any provider
        name = extra.get('name') or extra.get('display_name') or ''
        if name and not user.first_name:
            user.first_name = name
            updated = True
        if updated:
            user.save(update_fields=['email', 'first_name'])
            logger.info(f"Updated user fields for {user.username} from {instance.provider}")

        # Auto-create profile for all providers
        profile, profile_created = Profile.objects.get_or_create(user=user)

        profile_updated = False

        if instance.provider == 'github':
            github_login = extra.get('login', '')
            github_avatar = extra.get('avatar_url', '')
            if github_login and not profile.github_url:
                profile.github_url = f'https://github.com/{github_login}'
                profile_updated = True
            if github_avatar and not profile.avatar:
                profile.avatar = github_avatar
                profile_updated = True

        elif instance.provider == 'google':
            avatar = extra.get('picture', '')
            if avatar and not profile.avatar:
                profile.avatar = avatar
                profile_updated = True

        elif instance.provider == 'figma':
            avatar = extra.get('image_url') or extra.get('avatar_url', '')
            if avatar and not profile.avatar:
                profile.avatar = avatar
                profile_updated = True

        if profile_updated:
            profile.save(update_fields=['avatar', 'github_url'])
            logger.info(f"Updated profile for {user.username} from {instance.provider}")

        action = 'created' if profile_created else 'updated'
        logger.info(f"{instance.provider} profile {action} for user {user.username}")

    except Exception as e:
        logger.error(
            f"Failed to sync {instance.provider} profile for user {instance.user.username}: {str(e)}",
            exc_info=True,
            extra={'provider': instance.provider, 'user_id': instance.user.id}
        )
