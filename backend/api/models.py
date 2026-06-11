from django.db import models
from django.contrib.auth.models import User
from django.utils.text import slugify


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
        self.slug = slugify(self.user.username)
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
        max_length=20,
        choices=TYPE_CHOICES,
        default='other',
        help_text="Project type tag (web, mobile, api, etc.)"
    )
    repo_name = models.CharField(max_length=200, blank=True, help_text="GitHub repository name")
    repo_url = models.URLField(blank=True, help_text="GitHub repository URL")
    repo_id = models.IntegerField(null=True, blank=True, help_text="GitHub API repo ID")
    demo_url = models.URLField(blank=True, help_text="Live demo URL (Vercel, Netlify, etc)")
    og_image_url = models.URLField(blank=True, help_text="Cached OG image from demo URL")
    title = models.CharField(max_length=200, blank=True, help_text="Project title (auto-filled from repo if blank)")
    description = models.TextField(blank=True)
    technologies = models.CharField(max_length=500, blank=True, help_text="Comma separated technologies used")
    is_public = models.BooleanField(default=True, help_text="Public/Private visibility")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.title and self.repo_name:
            self.title = self.repo_name.replace('-', ' ').replace('_', ' ').title()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title or self.repo_name or f"Project {self.id}"

    class Meta:
        ordering = ['-created_at']
