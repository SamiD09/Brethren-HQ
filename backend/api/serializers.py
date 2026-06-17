from rest_framework import serializers
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import URLValidator
from dj_rest_auth.serializers import UserDetailsSerializer
from .models import Profile, Project


class ThumbnailUploadSerializer(serializers.Serializer):
    file = serializers.ImageField(required=True)

    def validate_file(self, file):
        from django.conf import settings
        if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
            raise serializers.ValidationError("Only JPEG, PNG, and WebP images allowed")
        if file.size > settings.MAX_AVATAR_SIZE:
            raise serializers.ValidationError("File size exceeds 5MB")
        return file


class AvatarUploadSerializer(serializers.Serializer):
    file = serializers.ImageField(required=True)

    def validate_file(self, file):
        from django.conf import settings
        if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
            raise serializers.ValidationError("Only JPEG, PNG, and WebP images allowed")
        if file.size > settings.MAX_AVATAR_SIZE:
            raise serializers.ValidationError("File size exceeds 5MB")
        try:
            from django.core.files.images import get_image_dimensions
            width, height = get_image_dimensions(file)
            if width > 4000 or height > 4000:
                raise serializers.ValidationError("Image dimensions too large (max 4000x4000)")
            file.seek(0)
        except Exception:
            raise serializers.ValidationError("Cannot read image dimensions")
        return file


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['username']


class UserPublicSerializer(serializers.ModelSerializer):
    """Public-safe user serializer — no email exposed."""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name']


class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    github_connected = serializers.SerializerMethodField()
    github_username = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            'id', 'user', 'avatar', 'display_name', 'bio', 'role', 'skills', 'slug',
            'github_url', 'github_public',
            'portfolio_url', 'portfolio_public',
            'twitter_url', 'twitter_public',
            'linkedin_url', 'linkedin_public',
            'whatsapp_number', 'whatsapp_public',
            'contact_email', 'contact_email_public',
            'location', 'location_public',
            'is_public', 'show_projects', 'theme', 'notifications_enabled',
            'github_connected', 'github_username',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['slug', 'user', 'created_at', 'updated_at']

    def validate_bio(self, value):
        if value and len(value) > 500:
            raise serializers.ValidationError("Bio cannot exceed 500 characters")
        return value

    def validate_skills(self, value):
        if not value:
            return value
        skills = [s.strip() for s in value.split(',') if s.strip()]
        if len(skills) > 20:
            raise serializers.ValidationError("Cannot have more than 20 skills")
        return ', '.join(skills)

    def validate_github_url(self, value):
        if not value:
            return value
        if 'github.com' not in value.lower():
            raise serializers.ValidationError("Must be a valid GitHub URL")
        return value

    def validate_portfolio_url(self, value):
        if not value:
            return value
        validator = URLValidator(schemes=['https', 'http'])
        try:
            validator(value)
        except DjangoValidationError:
            raise serializers.ValidationError("Invalid URL format")
        return value

    def validate_twitter_url(self, value):
        if not value:
            return value
        if 'twitter.com' not in value.lower() and 'x.com' not in value.lower():
            raise serializers.ValidationError("Must be a valid Twitter/X URL")
        return value

    def validate_linkedin_url(self, value):
        if not value:
            return value
        if 'linkedin.com' not in value.lower():
            raise serializers.ValidationError("Must be a valid LinkedIn URL")
        return value

    def get_github_connected(self, obj):
        accounts = [a for a in obj.user.socialaccount_set.all()]
        return any(a.provider == 'github' for a in accounts)

    def get_github_username(self, obj):
        accounts = [a for a in obj.user.socialaccount_set.all() if a.provider == 'github']
        if accounts:
            return accounts[0].extra_data.get('login', '')
        return ''


class ProfilePublicSerializer(serializers.ModelSerializer):
    """Stripped-down profile for visitors - only includes public fields"""
    user = serializers.SerializerMethodField()
    github_connected = serializers.SerializerMethodField()
    github_username = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            'id', 'user', 'avatar', 'display_name', 'bio', 'role', 'skills', 'slug',
            'github_url', 'portfolio_url', 'twitter_url', 'linkedin_url',
            'whatsapp_number', 'whatsapp_public',
            'contact_email', 'contact_email_public',
            'location', 'location_public',
            'is_public', 'show_projects',
            'github_connected', 'github_username',
            'created_at',
        ]

    def get_user(self, obj):
        return {
            'id': obj.user.id,
            'username': obj.user.username,
            'first_name': obj.user.first_name,
            'last_name': obj.user.last_name,
        }

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Only include social links that are marked public
        if not instance.github_public:
            data.pop('github_url', None)
        if not instance.portfolio_public:
            data.pop('portfolio_url', None)
        if not instance.twitter_public:
            data.pop('twitter_url', None)
        if not instance.linkedin_public:
            data.pop('linkedin_url', None)
        if not instance.whatsapp_public:
            data.pop('whatsapp_number', None)
        if not instance.contact_email_public:
            data.pop('contact_email', None)
        if not instance.location_public:
            data.pop('location', None)
        return data

    def get_github_connected(self, obj):
        accounts = [a for a in obj.user.socialaccount_set.all()]
        return any(a.provider == 'github' for a in accounts)

    def get_github_username(self, obj):
        accounts = [a for a in obj.user.socialaccount_set.all() if a.provider == 'github']
        if accounts:
            return accounts[0].extra_data.get('login', '')
        return ''


class ProfileListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for profile cards in list views"""
    user = serializers.SerializerMethodField()
    github_connected = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            'id', 'slug', 'avatar', 'display_name', 'bio', 'role', 'skills',
            'github_connected',
            'whatsapp_number', 'whatsapp_public',
            'contact_email', 'contact_email_public',
            'location', 'location_public',
            'user',
        ]

    def get_user(self, obj):
        return {
            'id': obj.user.id,
            'username': obj.user.username,
            'first_name': obj.user.first_name,
            'last_name': obj.user.last_name,
        }

    def get_github_connected(self, obj):
        accounts = [a for a in obj.user.socialaccount_set.all()]
        return any(a.provider == 'github' for a in accounts)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not instance.whatsapp_public:
            data.pop('whatsapp_number', None)
        if not instance.contact_email_public:
            data.pop('contact_email', None)
        if not instance.location_public:
            data.pop('location', None)
        return data


class ProjectListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for project cards in list views"""
    owner = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'description', 'repo_name', 'repo_url',
            'source', 'project_type', 'og_image_url', 'demo_url',
            'technologies',
            'owner',
        ]

    def get_owner(self, obj):
        return {
            'id': obj.owner.id,
            'username': obj.owner.username,
        }


class ProjectSerializer(serializers.ModelSerializer):
    owner = UserPublicSerializer(read_only=True)

    class Meta:
        model = Project
        fields = [
            'id', 'owner', 'source', 'project_type', 'repo_name', 'repo_url', 'repo_id',
            'demo_url', 'og_image_url', 'title', 'description', 'technologies',
            'is_public', 'created_at', 'updated_at',
        ]
        read_only_fields = ['owner', 'created_at', 'updated_at', 'og_image_url']

    def validate_title(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Title is required")
        if len(value) > 200:
            raise serializers.ValidationError("Title cannot exceed 200 characters")
        return value

    def validate_project_type(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Project type is required")
        if len(value.strip()) > 30:
            raise serializers.ValidationError("Project type cannot exceed 30 characters")
        return value.strip()

    def validate_repo_url(self, value):
        if not value:
            return value
        if not value.startswith('https://'):
            raise serializers.ValidationError("Repository URL must use HTTPS")
        return value

    def validate_demo_url(self, value):
        if not value:
            return value
        validator = URLValidator(schemes=['https'])
        try:
            validator(value)
        except DjangoValidationError:
            raise serializers.ValidationError("Demo URL must be HTTPS")
        return value

    def validate_description(self, value):
        if value and len(value) > 1000:
            raise serializers.ValidationError("Description cannot exceed 1000 characters")
        return value

    def validate_technologies(self, value):
        if not value:
            return value
        techs = [t.strip() for t in value.split(',') if t.strip()]
        if len(techs) > 30:
            raise serializers.ValidationError("Cannot have more than 30 technologies")
        return ', '.join(techs)


class CustomUserDetailsSerializer(UserDetailsSerializer):
    has_usable_password = serializers.SerializerMethodField()

    class Meta(UserDetailsSerializer.Meta):
        fields = UserDetailsSerializer.Meta.fields + ('first_name', 'last_name', 'has_usable_password')

    def get_has_usable_password(self, obj):
        return obj.has_usable_password()
