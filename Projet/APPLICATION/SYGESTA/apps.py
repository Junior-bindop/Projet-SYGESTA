from django.apps import AppConfig

class SygestaConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'SYGESTA'

    def ready(self):
        import SYGESTA.signals
