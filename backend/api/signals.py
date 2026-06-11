import logging
from django.db.models.signals import post_save
from django.dispatch import receiver
from allauth.socialaccount.models import SocialAccount
from .models import Profile

logger = logging.getLogger(__name__)


@receiver(post_save, sender=SocialAccount)
def sync_github_to_profile(sender, instance, created, **kwargs):
    if instance.provider != 'github':
        return

    try:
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
            logger.info(f"Updated user fields for {user.username} from GitHub")

        profile, profile_created = Profile.objects.get_or_create(user=user)
        github_login = extra.get('login', '')
        github_avatar = extra.get('avatar_url', '')
        profile_updated = False

        if github_login and not profile.github_url:
            profile.github_url = f'https://github.com/{github_login}'
            profile_updated = True
        if github_avatar and not profile.avatar:
            profile.avatar = github_avatar
            profile_updated = True
        if profile_updated:
            profile.save(update_fields=['github_url', 'avatar'])
            logger.info(f"Updated profile for {user.username} from GitHub")

        action = 'created' if profile_created else 'updated'
        logger.info(f"GitHub profile {action} for user {user.username}")

    except Exception as e:
        logger.error(
            f"Failed to sync GitHub profile for user {instance.user.username}: {str(e)}",
            exc_info=True,
            extra={'provider': 'github', 'user_id': instance.user.id}
        )
