from django.db import models
from django.contrib.auth.models import User
from django.utils.text import slugify
from django.core import signing
import hashlib
import base64
import os


FIGMA_TOKEN_SALT = 'brethren_figma_token'


def _get_fernet():
    """Get a Fernet instance using a key derived from SECRET_KEY."""
    from django.conf import settings
    secret = settings.SECRET_KEY or ''
    key_hash = hashlib.sha256(secret.encode()).digest()
    fernet_key = base64.urlsafe_b64encode(key_hash)
    from cryptography.fernet import Fernet
    return Fernet(fernet_key)


def encrypt_token(token):
    """Encrypt token using Fernet (AES-128-CBC). Falls back to Signer if cryptography unavailable."""
    if not token:
        return token
    try:
        return _get_fernet().encrypt(token.encode()).decode()
    except Exception:
        return signing.Signer(salt=FIGMA_TOKEN_SALT).sign(token)


def decrypt_token(signed_token):
    """Decrypt Fernet-encrypted token. Falls back to Signer for backward compatibility."""
    if not signed_token:
        return signed_token
    try:
        return _get_fernet().decrypt(signed_token.encode()).decode()
    except Exception:
        pass
    # Backward compatibility: try old Signer format
    try:
        return signing.Signer(salt=FIGMA_TOKEN_SALT).unsign(signed_token)
    except signing.BadSignature:
        return signed_token


class Profile(models.Model):
    """User profile with social links, privacy settings, and preferences"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    avatar = models.URLField(blank=True, help_text="URL to avatar image")
    display_name = models.CharField(max_length=100, blank=True, help_text="Optional display name")
    bio = models.TextField(blank=True, max_length=500, help_text="Your bio or about section (max 500 chars)")
    role = models.CharField(max_length=100, blank=True, help_text="Your role or title")
    skills = models.CharField(max_length=500, blank=True, help_text="Comma separated skills")
    slug = models.SlugField(unique=True, blank=True)

    github_url = models.URLField(blank=True, help_text="GitHub profile URL")
    github_public = models.BooleanField(default=True, help_text="Show GitHub link publicly")
    portfolio_url = models.URLField(blank=True, help_text="Portfolio/website URL")
    portfolio_public = models.BooleanField(default=True, help_text="Show portfolio link publicly")
    twitter_url = models.URLField(blank=True, help_text="Twitter/X profile URL")
    twitter_public = models.BooleanField(default=True, help_text="Show Twitter link publicly")
    linkedin_url = models.URLField(blank=True, help_text="LinkedIn profile URL")
    linkedin_public = models.BooleanField(default=True, help_text="Show LinkedIn link publicly")

    whatsapp_number = models.CharField(
        max_length=20, blank=True,
        help_text="WhatsApp number with country code e.g. +2348012345678"
    )
    whatsapp_public = models.BooleanField(
        default=False,
        help_text="Show WhatsApp number publicly"
    )
    contact_email = models.EmailField(
        blank=True,
        help_text="Public contact email (separate from login email)"
    )
    contact_email_public = models.BooleanField(
        default=True,
        help_text="Show contact email publicly"
    )
    location = models.CharField(
        max_length=100, blank=True,
        help_text="City, Country or just Country"
    )
    location_public = models.BooleanField(
        default=True,
        help_text="Show location publicly"
    )

    is_public = models.BooleanField(default=True, help_text="Make profile visible to visitors")
    show_projects = models.BooleanField(default=True, help_text="Show projects tab publicly")
    theme = models.CharField(max_length=10, default='light', choices=[('light', 'Light'), ('dark', 'Dark')])
    notifications_enabled = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        from django.db import IntegrityError
        new_slug = slugify(self.user.username)
        if not new_slug:
            new_slug = f"user-{self.user.id}"
        if new_slug != self.slug or not self.pk:
            self.slug = new_slug
            if not self.pk:
                original_slug = self.slug
                suffix = 1
                while True:
                    try:
                        super().save(*args, **kwargs)
                        return
                    except IntegrityError:
                        self.slug = f"{original_slug}-{suffix}"
                        suffix += 1
                        if suffix > 100:
                            raise
        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.username}'s Profile"

    class Meta:
        ordering = ['-created_at']


class Project(models.Model):
    """User project with repo info, demo URL, and OG image"""
    SOURCE_CHOICES = [
        ('github', 'GitHub'),
        ('figma', 'Figma'),
        ('manual', 'Manual'),
    ]
    TYPE_CHOICES = [
        ('github', 'GitHub'),
        ('figma', 'Figma'),
        ('web', 'Web App'),
        ('mobile', 'Mobile App'),
        ('api', 'API / Library'),
        ('cli', 'CLI Tool'),
        ('design', 'Design / UI'),
        ('docs', 'Documentation'),
        ('other', 'Other'),
    ]

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='projects')
    source = models.CharField(
        max_length=20,
        choices=SOURCE_CHOICES,
        default='manual',
        help_text="Where the project was added from (github, figma, or manual)"
    )
    project_type = models.CharField(
        max_length=30,
        default='other',
        help_text="Project type tag (web, mobile, api, etc.) or custom type"
    )
    repo_name = models.CharField(max_length=200, blank=True, help_text="GitHub repository name")
    repo_url = models.URLField(blank=True, help_text="GitHub repository URL")
    repo_id = models.IntegerField(null=True, blank=True, help_text="GitHub API repo ID")
    demo_url = models.URLField(blank=True, help_text="Live demo URL (Vercel, Netlify, etc)")
    og_image_url = models.CharField(max_length=500, blank=True, help_text="OG image or Figma thumbnail URL")
    title = models.CharField(max_length=200, blank=True, help_text="Project title (auto-filled from repo if blank)")
    description = models.TextField(blank=True)
    technologies = models.CharField(max_length=500, blank=True, help_text="Comma separated technologies used")
    is_public = models.BooleanField(default=True, help_text="Public/Private visibility", db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.title and self.repo_name:
            self.title = self.repo_name.replace('-', ' ').replace('_', ' ').title()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title or self.repo_name or f"Project {self.id}"

    class Meta:
        ordering = ['-created_at']


class FigmaToken(models.Model):
    """Stores Figma OAuth access token per user"""
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='figma_token'
    )
    access_token = models.TextField(help_text="Figma OAuth access token")
    refresh_token = models.TextField(
        blank=True,
        help_text="Figma OAuth refresh token"
    )
    token_type = models.CharField(max_length=50, default='Bearer')
    expires_in = models.IntegerField(
        null=True,
        blank=True,
        help_text="Token expiry in seconds"
    )
    figma_user_id = models.CharField(
        max_length=100,
        blank=True,
        help_text="Figma user ID"
    )
    figma_email = models.EmailField(
        blank=True,
        help_text="Figma account email"
    )
    figma_handle = models.CharField(
        max_length=200,
        blank=True,
        help_text="Figma display name"
    )
    figma_avatar_url = models.URLField(
        blank=True,
        help_text="Figma profile image URL"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def get_access_token(self):
        return decrypt_token(self.access_token)

    def get_refresh_token(self):
        return decrypt_token(self.refresh_token)

    def save(self, *args, **kwargs):
        if self.access_token and not self._is_encrypted(self.access_token):
            self.access_token = encrypt_token(self.access_token)
        if self.refresh_token and not self._is_encrypted(self.refresh_token):
            self.refresh_token = encrypt_token(self.refresh_token)
        super().save(*args, **kwargs)

    @staticmethod
    def _is_encrypted(value):
        if not value:
            return False
        # Fernet tokens start with 'gAAAAA' and contain no ':'
        if value.startswith('gAAAAA'):
            return True
        # Old Signer format contains ':'
        return ':' in value and len(value.split(':')[-1]) == 43

    def __str__(self):
        return f"{self.user.username}'s Figma Token"

    class Meta:
        ordering = ['-created_at']


class FigmaFile(models.Model):
    """Imported Figma file linked to a user"""
    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='figma_files'
    )
    file_key = models.CharField(
        max_length=200,
        help_text="Figma file key (unique identifier)"
    )
    file_name = models.CharField(
        max_length=300,
        help_text="Figma file name"
    )
    thumbnail_url = models.URLField(
        blank=True,
        help_text="Figma-hosted thumbnail URL (no storage needed)"
    )
    figma_url = models.URLField(
        blank=True,
        help_text="Direct URL to open file in Figma"
    )
    last_modified = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Last modified date from Figma API"
    )
    pages_count = models.IntegerField(
        null=True,
        blank=True,
        help_text="Number of pages in the file"
    )
    components_count = models.IntegerField(
        null=True,
        blank=True,
        help_text="Number of components in the file"
    )
    team_name = models.CharField(
        max_length=200,
        blank=True,
        help_text="Team the file belongs to"
    )
    project_name = models.CharField(
        max_length=200,
        blank=True,
        help_text="Project the file belongs to"
    )
    description = models.TextField(
        blank=True,
        help_text="Optional description added by user"
    )
    is_public = models.BooleanField(
        default=True,
        help_text="Show this file publicly on profile"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.owner.username} - {self.file_name}"

    class Meta:
        ordering = ['-last_modified', '-created_at']
        constraints = [
            models.UniqueConstraint(fields=['owner', 'file_key'], name='unique_owner_file_key')
        ]


class AuthorizedEmail(models.Model):
    """Whitelist of emails allowed to register/login via OAuth"""
    email = models.EmailField(unique=True)
    notes = models.TextField(blank=True, help_text="Optional note (e.g. why authorized)")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.email
