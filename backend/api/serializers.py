from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile, Project


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['username']


class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Profile
        fields = [
            'id', 'user', 'avatar', 'display_name', 'bio', 'role', 'skills', 'slug',
            'github_url', 'github_public',
            'portfolio_url', 'portfolio_public',
            'twitter_url', 'twitter_public',
            'linkedin_url', 'linkedin_public',
            'is_public', 'show_projects', 'theme', 'notifications_enabled',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['slug', 'user', 'created_at', 'updated_at']


class ProfilePublicSerializer(serializers.ModelSerializer):
    """Stripped-down profile for visitors - only includes public fields"""
    user = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            'id', 'user', 'avatar', 'display_name', 'bio', 'role', 'skills', 'slug',
            'github_url', 'portfolio_url', 'twitter_url', 'linkedin_url',
            'is_public', 'show_projects', 'created_at',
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
        return data


class ProfileListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for profile cards in list views"""
    user = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            'id', 'slug', 'avatar', 'display_name', 'bio', 'role', 'skills',
        ]

    def get_user(self, obj):
        return {
            'id': obj.user.id,
            'username': obj.user.username,
            'first_name': obj.user.first_name,
            'last_name': obj.user.last_name,
        }


class ProjectListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for project cards in list views"""
    owner = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'description', 'repo_name', 'repo_url',
            'source', 'project_type', 'og_image_url', 'demo_url',
        ]

    def get_owner(self, obj):
        return {
            'id': obj.owner.id,
            'username': obj.owner.username,
        }


class ProjectSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)

    class Meta:
        model = Project
        fields = [
            'id', 'owner', 'source', 'project_type', 'repo_name', 'repo_url', 'repo_id',
            'demo_url', 'og_image_url', 'title', 'description',
            'is_public', 'created_at', 'updated_at',
        ]
        read_only_fields = ['owner', 'created_at', 'updated_at', 'og_image_url']
