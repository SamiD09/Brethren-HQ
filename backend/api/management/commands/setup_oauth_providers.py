import os
from django.core.management.base import BaseCommand
from allauth.socialaccount.models import SocialApp
from django.contrib.sites.models import Site


class Command(BaseCommand):
    help = 'Create/update SocialApp entries for OAuth providers from environment variables'

    def handle(self, *args, **options):
        site = Site.objects.get_current()

        providers = [
            {
                'provider': 'google',
                'name': 'Google',
                'client_id': os.environ.get('GOOGLE_CLIENT_ID', ''),
                'secret': os.environ.get('GOOGLE_CLIENT_SECRET', ''),
            },
            {
                'provider': 'github',
                'name': 'GitHub',
                'client_id': os.environ.get('GITHUB_CLIENT_ID', ''),
                'secret': os.environ.get('GITHUB_CLIENT_SECRET', ''),
            },
            {
                'provider': 'figma',
                'name': 'Figma',
                'client_id': os.environ.get('FIGMA_CLIENT_ID', ''),
                'secret': os.environ.get('FIGMA_CLIENT_SECRET', ''),
            },
        ]

        for p in providers:
            if not p['client_id']:
                self.stdout.write(self.style.WARNING(
                    f"Skipping {p['name']}: no CLIENT_ID in env"
                ))
                continue

            app, created = SocialApp.objects.update_or_create(
                provider=p['provider'],
                defaults={
                    'name': p['name'],
                    'client_id': p['client_id'],
                    'secret': p['secret'],
                },
            )
            app.sites.add(site)

            status = 'Created' if created else 'Updated'
            self.stdout.write(self.style.SUCCESS(
                f"{status} SocialApp for {p['name']} (provider={p['provider']})"
            ))

        self.stdout.write(self.style.SUCCESS('Done.'))
