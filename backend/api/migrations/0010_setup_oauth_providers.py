import os
from django.db import migrations


def create_social_apps(apps, schema_editor):
    SocialApp = apps.get_model('socialaccount', 'SocialApp')
    Site = apps.get_model('sites', 'Site')
    site = Site.objects.get_current()

    providers = [
        ('google', 'Google', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'),
        ('github', 'GitHub', 'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET'),
        ('figma', 'Figma', 'FIGMA_CLIENT_ID', 'FIGMA_CLIENT_SECRET'),
    ]

    for provider, name, id_env, secret_env in providers:
        client_id = os.environ.get(id_env, '')
        if not client_id:
            continue
        app, _ = SocialApp.objects.update_or_create(
            provider=provider,
            defaults={
                'name': name,
                'client_id': client_id,
                'secret': os.environ.get(secret_env, ''),
            },
        )
        app.sites.add(site)


class Migration(migrations.Migration):
    dependencies = [
        ('api', '0009_alter_figmafile_unique_together_and_more'),
    ]

    operations = [
        migrations.RunPython(create_social_apps, migrations.RunPython.noop),
    ]
