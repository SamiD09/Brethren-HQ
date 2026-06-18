"""
Backfill og_image_url for existing Figma projects that don't have a thumbnail.

Usage:
    python manage.py backfill_figma_thumbnails

Optional:
    python manage.py backfill_figma_thumbnails --dry-run   # Preview without saving
"""

import re
import logging
import requests
from django.core.management.base import BaseCommand
from api.models import Project, FigmaToken

logger = logging.getLogger(__name__)

FIGMA_API_BASE = 'https://api.figma.com/v1'


def figma_headers(access_token):
    return {
        'Authorization': f'Bearer {access_token}',
        'X-FIGMA-TOKEN': access_token,
    }


def extract_file_key(url):
    if not url:
        return None
    m = re.search(r'/(?:file|board|design)/([a-zA-Z0-9_-]+)', url)
    return m.group(1) if m else None


def get_access_token(user):
    try:
        token = FigmaToken.objects.get(user=user)
    except FigmaToken.DoesNotExist:
        return None

    refresh_token = token.get_refresh_token()
    if token.expires_in and refresh_token:
        age = (__import__('django.utils.timezone', fromlist=['now']).now() - token.updated_at).total_seconds()
        if age >= token.expires_in - 300:
            try:
                from api.figma_views import FIGMA_TOKEN_URL, FIGMA_CLIENT_ID, FIGMA_CLIENT_SECRET
                res = requests.post(
                    FIGMA_TOKEN_URL,
                    data={
                        'client_id': FIGMA_CLIENT_ID,
                        'client_secret': FIGMA_CLIENT_SECRET,
                        'refresh_token': refresh_token,
                        'grant_type': 'refresh_token',
                    },
                    headers={'Content-Type': 'application/x-www-form-urlencoded'},
                    timeout=15,
                )
                if res.status_code == 200:
                    data = res.json()
                    if data.get('access_token'):
                        token.access_token = data['access_token']
                    if data.get('refresh_token'):
                        token.refresh_token = data['refresh_token']
                    if data.get('expires_in'):
                        token.expires_in = data['expires_in']
                    token.save()
            except Exception:
                pass

    return token.access_token


def fetch_first_page_thumbnail(file_key, access_token):
    headers = figma_headers(access_token)

    # Fetch file structure to get first page ID
    try:
        res = requests.get(
            f"{FIGMA_API_BASE}/files/{file_key}",
            headers=headers,
            params={'depth': 1},
            timeout=15,
        )
        if res.status_code == 401:
            return None
        if res.status_code != 200:
            return None

        doc = res.json().get('document', {})
        canvas_pages = [c for c in doc.get('children', []) if c.get('type') == 'CANVAS']
        if not canvas_pages:
            return None

        first_page_id = canvas_pages[0]['id']
    except Exception:
        return None

    # Export first page as thumbnail
    try:
        img_res = requests.get(
            f"{FIGMA_API_BASE}/images/{file_key}",
            headers=headers,
            params={'ids': first_page_id, 'format': 'png', 'scale': 2},
            timeout=20,
        )
        if img_res.status_code == 200:
            images = img_res.json().get('images', {})
            return images.get(first_page_id, '') or None
    except Exception:
        pass

    return None


class Command(BaseCommand):
    help = 'Backfill og_image_url for existing Figma projects without thumbnails'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Preview changes without saving',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']

        projects = Project.objects.filter(
            source='figma',
            og_image_url='',
        ).select_related('owner')

        total = projects.count()
        self.stdout.write(f"Found {total} Figma projects without thumbnails")

        if total == 0:
            self.stdout.write(self.style.SUCCESS("Nothing to backfill"))
            return

        updated = 0
        skipped = 0

        for project in projects:
            file_key = extract_file_key(project.repo_url)
            if not file_key:
                self.stdout.write(f"  SKIP {project.id}: no file_key in {project.repo_url}")
                skipped += 1
                continue

            access_token = get_access_token(project.owner)
            if not access_token:
                self.stdout.write(f"  SKIP {project.id}: no Figma token for {project.owner.username}")
                skipped += 1
                continue

            thumbnail_url = fetch_first_page_thumbnail(file_key, access_token)
            if not thumbnail_url:
                self.stdout.write(f"  SKIP {project.id}: could not fetch thumbnail for {file_key}")
                skipped += 1
                continue

            if dry_run:
                self.stdout.write(f"  WOULD UPDATE {project.id} ({project.title}): {thumbnail_url[:80]}...")
            else:
                project.og_image_url = thumbnail_url
                project.save(update_fields=['og_image_url'])
                self.stdout.write(f"  UPDATED {project.id} ({project.title})")

            updated += 1

        self.stdout.write("")
        if dry_run:
            self.stdout.write(self.style.WARNING(f"Dry run: would update {updated}, skip {skipped}"))
        else:
            self.stdout.write(self.style.SUCCESS(f"Done: updated {updated}, skipped {skipped}"))
