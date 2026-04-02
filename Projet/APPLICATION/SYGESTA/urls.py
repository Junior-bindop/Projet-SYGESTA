from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (CandidatureViewSet, UserViewSet, ProfilStagiaireViewSet, ProfilEncadreurViewSet, 
                    EmploiDuTempsViewSet, EvaluationViewSet, ResultatEvaluationViewSet, 
                    DocumentViewSet, NotificationViewSet)

router = DefaultRouter()
router.register(r'candidatures', CandidatureViewSet, basename='candidature')
router.register(r'users', UserViewSet, basename='user')
router.register(r'stagiaires', ProfilStagiaireViewSet, basename='stagiaire')
router.register(r'encadreurs', ProfilEncadreurViewSet, basename='encadreur')
router.register(r'emplois', EmploiDuTempsViewSet, basename='emploi')
router.register(r'evaluations', EvaluationViewSet, basename='evaluation')
router.register(r'resultats', ResultatEvaluationViewSet, basename='resultat')
router.register(r'documents', DocumentViewSet, basename='document')
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    path('api/', include(router.urls)),
]
