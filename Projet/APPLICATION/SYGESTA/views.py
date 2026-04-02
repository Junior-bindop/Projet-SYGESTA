from django.db import models
from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Candidature, User, ProfilStagiaire, ProfilEncadreur, EmploiDuTemps, Evaluation, ResultatEvaluation, Document, Notification
from .serializers import (CandidatureSerializer, UserSerializer, ProfilStagiaireSerializer, 
                          ProfilEncadreurSerializer, EmploiDuTempsSerializer, EvaluationSerializer, 
                          ResultatEvaluationSerializer, DocumentSerializer, NotificationSerializer)

from .utils import generate_attestation_pdf
from django.http import HttpResponse

class CandidatureViewSet(viewsets.ModelViewSet):
    queryset = Candidature.objects.all().order_by('-date_soumission')
    serializer_class = CandidatureSerializer

    def get_permissions(self):
        if self.action == 'create':
            permission_classes = [permissions.AllowAny]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def partial_update(self, request, *args, **kwargs):
        # On s'assure que seul l'admin change le statut d'une candidature
        if request.user.role != 'ADMIN':
            return Response({"detail": "Seul l'administrateur peut modifier une candidature."}, status=status.HTTP_403_FORBIDDEN)
        return super().partial_update(request, *args, **kwargs)

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        # Handle password change if provided
        password = request.data.get('password')
        if password:
            instance.set_password(password)
            instance.save()
        self.perform_update(serializer)
        return Response(serializer.data)

class ProfilStagiaireViewSet(viewsets.ModelViewSet):
    queryset = ProfilStagiaire.objects.all()
    serializer_class = ProfilStagiaireSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'STAGIAIRE':
            return self.queryset.filter(user=self.request.user)
        return self.queryset

    @action(detail=True, methods=['get'])
    def telecharger_attestation(self, request, pk=None):
        stagiaire = self.get_object()
        # Sécurité basique : l'utilisateur doit être le stagiaire ou admin
        if request.user != stagiaire.user and request.user.role != 'ADMIN':
            return Response({"detail": "Accès refusé."}, status=status.HTTP_403_FORBIDDEN)
            
        pdf_content = generate_attestation_pdf(stagiaire)
        response = HttpResponse(pdf_content, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="Attestation_{stagiaire.user.last_name}.pdf"'
        return response

class ProfilEncadreurViewSet(viewsets.ModelViewSet):
    queryset = ProfilEncadreur.objects.all()
    serializer_class = ProfilEncadreurSerializer
    permission_classes = [permissions.IsAuthenticated]

class EmploiDuTempsViewSet(viewsets.ModelViewSet):
    queryset = EmploiDuTemps.objects.all()
    serializer_class = EmploiDuTempsSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STAGIAIRE':
            return self.queryset.filter(Q(stagiaire__user=user) | Q(stagiaire__isnull=True))
        elif user.role == 'ENCADREUR':
            # Un encadreur voit ses propres créations ET l'emploi du temps global
            return self.queryset.filter(Q(encadreur__user=user) | Q(stagiaire__isnull=True))
        return self.queryset

class EvaluationViewSet(viewsets.ModelViewSet):
    queryset = Evaluation.objects.all()
    serializer_class = EvaluationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'ENCADREUR':
            return self.queryset.filter(encadreur__user=user)
        return self.queryset

class ResultatEvaluationViewSet(viewsets.ModelViewSet):
    queryset = ResultatEvaluation.objects.all()
    serializer_class = ResultatEvaluationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STAGIAIRE':
            return self.queryset.filter(stagiaire__user=user)
        return self.queryset

class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return self.queryset.filter(models.Q(proprietaire=user) | models.Q(destinataire=user))

    def perform_create(self, serializer):
        serializer.save(proprietaire=self.request.user)

class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user).order_by('-date_creation')
