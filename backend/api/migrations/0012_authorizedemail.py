from django.db import migrations, models


def populate_authorized_emails(apps, schema_editor):
    """Backfill AuthorizedEmail from existing users who have profiles."""
    User = apps.get_model('auth', 'User')
    AuthorizedEmail = apps.get_model('api', 'AuthorizedEmail')
    for user in User.objects.select_related('profile').filter(profile__isnull=False):
        if user.email:
            AuthorizedEmail.objects.get_or_create(email=user.email)


def reverse_populate(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0011_expand_project_type'),
    ]

    operations = [
        migrations.CreateModel(
            name='AuthorizedEmail',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('email', models.EmailField(max_length=254, unique=True)),
                ('notes', models.TextField(blank=True, help_text='Optional note (e.g. why authorized)')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
            ],
            options={
                'ordering': ['-created_at'],
            },
        ),
        migrations.RunPython(populate_authorized_emails, reverse_populate),
    ]
