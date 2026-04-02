from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager

ROLE_CHOICES = (
    ('VISITEUR', 'Visiteur'),
    ('STAGIAIRE', 'Stagiaire'),
    ('ENCADREUR', 'Encadreur'),
    ('ADMIN', 'Administrateur'),
)

STATUT_CANDIDATURE = (
    ('EN_ATTENTE', 'En Attente'),
    ('ACCEPTE', 'Acceptée'),
    ('REFUSE', 'Refusée'),
)

class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'ADMIN')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)

class User(AbstractUser):
    username = None
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='VISITEUR')
    telephone = models.CharField(max_length=20, blank=True, null=True)
    photo = models.ImageField(upload_to='photos/', blank=True, null=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    objects = CustomUserManager()

    def __str__(self):
        return self.email

class Candidature(models.Model):
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    email = models.EmailField()
    telephone = models.CharField(max_length=20)
    specialite = models.CharField(max_length=150)
    niveau = models.CharField(max_length=50)
    lettre_recommandation = models.FileField(upload_to='candidatures/lettres/')
    demande_stage = models.FileField(upload_to='candidatures/demandes/')
    cv = models.FileField(upload_to='candidatures/cvs/')
    certificat_scolarite = models.FileField(upload_to='candidatures/certificats/')
    statut = models.CharField(max_length=20, choices=STATUT_CANDIDATURE, default='EN_ATTENTE')
    date_soumission = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.nom} {self.prenom} - {self.statut}"

class ProfilEncadreur(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profil_encadreur')
    fonction = models.CharField(max_length=100)
    est_libre = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.first_name} {self.user.last_name} ({self.fonction})"

class ProfilStagiaire(models.Model):
    STATUT_STAGIAIRE = (
        ('ACTIF', 'Actif'),
        ('TERMINE', 'Terminé'),
        ('EN_ATTENTE', 'En Attente'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profil_stagiaire')
    candidature = models.OneToOneField(Candidature, on_delete=models.SET_NULL, null=True, blank=True)
    encadreur = models.ForeignKey(ProfilEncadreur, on_delete=models.SET_NULL, null=True, blank=True, related_name='stagiaires')
    niveau = models.CharField(max_length=50)
    filiere = models.CharField(max_length=150)
    theme = models.CharField(max_length=200, blank=True, null=True)
    date_debut = models.DateField(blank=True, null=True)
    date_fin = models.DateField(blank=True, null=True)
    statut = models.CharField(max_length=20, choices=STATUT_STAGIAIRE, default='EN_ATTENTE')

    def __str__(self):
        return f"{self.user.first_name} {self.user.last_name}"

class EmploiDuTemps(models.Model):
    TYPE_ACTIVITE = (
        ('ATELIER', 'Atelier'),
        ('EVAL', 'Evaluation'),
        ('PAUSE', 'Pause'),
        ('FERIE', 'Jour Férié'),
    )
    encadreur = models.ForeignKey(ProfilEncadreur, on_delete=models.CASCADE, related_name='emplois_crees', null=True, blank=True)
    stagiaire = models.ForeignKey(ProfilStagiaire, on_delete=models.CASCADE, related_name='emplois_assignes', null=True, blank=True)
    titre = models.CharField(max_length=150)
    description = models.CharField(max_length=200, blank=True, null=True)
    type_activite = models.CharField(max_length=20, choices=TYPE_ACTIVITE, default='ATELIER')
    date = models.DateField()
    heure_debut = models.TimeField()
    heure_fin = models.TimeField()
    
    def __str__(self):
        return f"{self.date} {self.heure_debut} - {self.titre}"

class Evaluation(models.Model):
    encadreur = models.ForeignKey(ProfilEncadreur, on_delete=models.CASCADE, related_name='evaluations_crees')
    titre = models.CharField(max_length=150)
    date = models.DateField()
    heure_debut = models.TimeField()
    heure_fin = models.TimeField()
    questions_json = models.JSONField(blank=True, null=True) # Structure pour stocker le QCM
    
    def __str__(self):
        return f"QCM: {self.titre} ({self.date})"

class ResultatEvaluation(models.Model):
    evaluation = models.ForeignKey(Evaluation, on_delete=models.CASCADE, related_name='resultats')
    stagiaire = models.ForeignKey(ProfilStagiaire, on_delete=models.CASCADE, related_name='notes')
    note = models.FloatField(blank=True, null=True) # /20
    soumis = models.BooleanField(default=False)
    
    def __str__(self):
        return f"Resultat {self.stagiaire} - {self.evaluation.titre} : {self.note}/20"

class Document(models.Model):
    titre = models.CharField(max_length=150)
    fichier = models.FileField(upload_to='documents/')
    proprietaire = models.ForeignKey(User, on_delete=models.CASCADE, related_name='mes_documents')
    destinataire = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='documents_recus')
    date_envoi = models.DateTimeField(auto_now_add=True)
    signe = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.titre} par {self.proprietaire}"

class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    titre = models.CharField(max_length=100)
    message = models.TextField()
    lu = models.BooleanField(default=False)
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notif vers {self.user}: {self.titre}"
