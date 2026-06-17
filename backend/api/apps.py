from django.apps import AppConfig


class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        import api.signals  # Import signals when app is ready
        import core.figma_adapter  # noqa: F401 - patches allauth Figma OAuth adapter