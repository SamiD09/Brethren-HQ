from django.contrib import admin
from .models import Profile, Project


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'display_name', 'is_public', 'show_projects', 'theme')
    list_filter = ('is_public', 'show_projects', 'theme', 'notifications_enabled')
    search_fields = ('user__username', 'display_name', 'bio')
    readonly_fields = ('slug', 'created_at', 'updated_at')


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'owner', 'is_public', 'created_at')
    list_filter = ('is_public', 'created_at',)
    search_fields = ('title', 'description', 'repo_name', 'owner__username')
