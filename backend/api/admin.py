from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import Profile, Project, FigmaToken, FigmaFile, AuthorizedEmail


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = (
        'avatar_preview',
        'user_link',
        'display_name',
        'role',
        'is_public_badge',
        'show_projects',
        'theme',
        'created_at_date'
    )
    list_filter = (
        'is_public',
        'show_projects',
        'theme',
        'notifications_enabled',
        'created_at'
    )
    search_fields = (
        'user__username',
        'user__email',
        'user__first_name',
        'user__last_name',
        'display_name',
        'role',
        'skills',
        'bio'
    )
    readonly_fields = ('slug', 'created_at', 'updated_at', 'avatar_preview_large')

    fieldsets = (
        ('Account Details', {
            'fields': ('user', 'slug'),
        }),
        ('Profile Information', {
            'fields': (
                'display_name',
                'role',
                'bio',
                'skills',
                ('avatar', 'avatar_preview_large')
            ),
        }),
        ('Social Links & Visibility', {
            'fields': (
                ('github_url', 'github_public'),
                ('portfolio_url', 'portfolio_public'),
                ('twitter_url', 'twitter_public'),
                ('linkedin_url', 'linkedin_public'),
                ('whatsapp_number', 'whatsapp_public'),
                ('contact_email', 'contact_email_public'),
                ('location', 'location_public'),
            ),
        }),
        ('Settings & Preferences', {
            'fields': (
                'is_public',
                'show_projects',
                'theme',
                'notifications_enabled'
            ),
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )

    def avatar_preview(self, obj):
        if obj.avatar:
            return format_html(
                '<img src="{}" style="width: 36px; height: 36px; border-radius: 50%; object-cover: cover; border: 1px solid #ddd;" />',
                obj.avatar
            )
        return format_html(
            '<div style="width: 36px; height: 36px; border-radius: 50%; background-color: #ddd; display: flex; align-items: center; justify-content: center; color: #555; font-size: 12px; font-weight: bold;">?</div>'
        )
    avatar_preview.short_description = 'Avatar'

    def avatar_preview_large(self, obj):
        if obj.avatar:
            return format_html(
                '<img src="{}" style="max-width: 150px; max-height: 150px; border-radius: 12px; border: 2px solid #ddd; padding: 4px;" />',
                obj.avatar
            )
        return "No avatar set"
    avatar_preview_large.short_description = 'Avatar Preview'

    def user_link(self, obj):
        url = reverse("admin:auth_user_change", args=[obj.user.id])
        return format_html('<a href="{}" style="font-weight: bold; color: #447e9b;">{}</a>', url, obj.user.username)
    user_link.short_description = 'User'
    user_link.admin_order_field = 'user__username'

    def is_public_badge(self, obj):
        if obj.is_public:
            return format_html('<span style="background-color: #28a745; color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: bold;">Public</span>')
        return format_html('<span style="background-color: #dc3545; color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: bold;">Private</span>')
    is_public_badge.short_description = 'Visibility'
    is_public_badge.admin_order_field = 'is_public'

    def created_at_date(self, obj):
        return obj.created_at.strftime('%Y-%m-%d')
    created_at_date.short_description = 'Joined'
    created_at_date.admin_order_field = 'created_at'


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'owner_link',
        'source_badge',
        'type_badge',
        'is_public_badge',
        'created_at_date'
    )
    list_filter = (
        'source',
        'project_type',
        'is_public',
        'created_at'
    )
    search_fields = (
        'title',
        'description',
        'repo_name',
        'technologies',
        'owner__username',
        'owner__email'
    )
    readonly_fields = ('created_at', 'updated_at', 'og_image_preview')

    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'owner', 'description', 'technologies'),
        }),
        ('Project Source & Type', {
            'fields': (
                ('source', 'project_type'),
                'repo_name',
                'repo_url',
                'repo_id'
            ),
        }),
        ('Live Site & Preview', {
            'fields': (
                'demo_url',
                ('og_image_url', 'og_image_preview')
            ),
        }),
        ('Settings', {
            'fields': ('is_public',),
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )

    def owner_link(self, obj):
        url = reverse("admin:auth_user_change", args=[obj.owner.id])
        return format_html('<a href="{}" style="color: #447e9b;">{}</a>', url, obj.owner.username)
    owner_link.short_description = 'Owner'
    owner_link.admin_order_field = 'owner__username'

    def source_badge(self, obj):
        colors = {
            'github': '#24292f',
            'figma': '#f24e1e',
            'manual': '#6c757d'
        }
        bg_color = colors.get(obj.source, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase;">{}</span>',
            bg_color,
            obj.source
        )
    source_badge.short_description = 'Source'
    source_badge.admin_order_field = 'source'

    def type_badge(self, obj):
        colors = {
            'web': '#007bff',
            'mobile': '#28a745',
            'api': '#fd7e14',
            'cli': '#6f42c1',
            'design': '#e83e8c',
            'docs': '#17a2b8',
            'other': '#6c757d'
        }
        bg_color = colors.get(obj.project_type, '#6c757d')
        label = obj.get_project_type_display()
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold;">{}</span>',
            bg_color,
            label
        )
    type_badge.short_description = 'Type'
    type_badge.admin_order_field = 'project_type'

    def is_public_badge(self, obj):
        if obj.is_public:
            return format_html('<span style="background-color: #28a745; color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: bold;">Public</span>')
        return format_html('<span style="background-color: #dc3545; color: white; padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: bold;">Private</span>')
    is_public_badge.short_description = 'Visibility'
    is_public_badge.admin_order_field = 'is_public'

    def created_at_date(self, obj):
        return obj.created_at.strftime('%Y-%m-%d')
    created_at_date.short_description = 'Created'
    created_at_date.admin_order_field = 'created_at'

    def og_image_preview(self, obj):
        if obj.og_image_url:
            return format_html(
                '<img src="{}" style="max-width: 250px; max-height: 140px; border-radius: 8px; border: 1px solid #ddd; padding: 2px;" />',
                obj.og_image_url
            )
        return "No preview image available"
    og_image_preview.short_description = 'OG Image Preview'


@admin.register(FigmaToken)
class FigmaTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'figma_handle', 'figma_email', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('user__username', 'user__email', 'figma_handle', 'figma_email')
    readonly_fields = ('created_at', 'updated_at')

    def masked_access_token(self, obj):
        token = obj.get_access_token()
        if token and len(token) > 8:
            return f"{token[:4]}...{token[-4:]}"
        return '(empty)' if not token else token
    masked_access_token.short_description = 'Access Token'

    def masked_refresh_token(self, obj):
        token = obj.get_refresh_token()
        if token and len(token) > 8:
            return f"{token[:4]}...{token[-4:]}"
        return '(empty)' if not token else token
    masked_refresh_token.short_description = 'Refresh Token'

    fieldsets = (
        ('User', {'fields': ('user',)}),
        ('Figma Account', {
            'fields': ('figma_user_id', 'figma_handle', 'figma_email', 'figma_avatar_url'),
        }),
        ('Token Details', {
            'fields': ('masked_access_token', 'masked_refresh_token', 'token_type', 'expires_in'),
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


@admin.register(FigmaFile)
class FigmaFileAdmin(admin.ModelAdmin):
    list_display = ('file_name', 'owner', 'team_name', 'project_name', 'is_public', 'created_at')
    list_filter = ('is_public', 'created_at', 'team_name')
    search_fields = ('file_name', 'owner__username', 'owner__email', 'file_key', 'team_name', 'project_name')
    readonly_fields = ('created_at', 'updated_at')

    fieldsets = (
        ('Basic Information', {
            'fields': ('owner', 'file_key', 'file_name'),
        }),
        ('Links & Media', {
            'fields': ('thumbnail_url', 'figma_url'),
        }),
        ('File Details', {
            'fields': ('pages_count', 'components_count', 'last_modified'),
        }),
        ('Organization', {
            'fields': ('team_name', 'project_name', 'description'),
        }),
        ('Visibility', {
            'fields': ('is_public',),
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


@admin.register(AuthorizedEmail)
class AuthorizedEmailAdmin(admin.ModelAdmin):
    list_display = ('email', 'notes', 'created_at')
    search_fields = ('email',)
    list_filter = ('created_at',)
