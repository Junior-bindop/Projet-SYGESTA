import os
import django
import sys
from datetime import date, time, timedelta

# Configuration de l'environnement Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'APPLICATION.settings')
django.setup()

from SYGESTA.models import User, Candidature, ProfilStagiaire, ProfilEncadreur, EmploiDuTemps, Evaluation, ResultatEvaluation, Document, Notification
from django.utils import timezone

def seed():
    print("Nettoyage de la base de données...")
    User.objects.exclude(is_superuser=True).delete()
    Candidature.objects.all().delete()
    Evaluation.objects.all().delete()
    Document.objects.all().delete()
    Notification.objects.all().delete()

    # 1. Création des Utilisateurs
    print("Création des utilisateurs...")
    admin = User.objects.create_user(email='admin@sygesta.com', password='admin123', first_name='Jean', last_name='Admin', role='ADMIN')
    
    enc_user = User.objects.create_user(email='encadreur@sygesta.com', password='encadreur123', first_name='Marc', last_name='Zogo', role='ENCADREUR')
    enc_profil = ProfilEncadreur.objects.create(user=enc_user, fonction='Chef de Projet Senior')
    
    sta_user = User.objects.create_user(email='stagiaire@sygesta.com', password='stagiaire123', first_name='Marie', last_name='Nguema', role='STAGIAIRE')
    sta_profil = ProfilStagiaire.objects.create(
        user=sta_user, 
        encadreur=enc_profil, 
        niveau='Master 1', 
        filiere='Génie Logiciel', 
        theme='Développement d\'une plateforme de gestion de stages',
        statut='ACTIF'
    )

    # 2. Création de Candidatures
    print("Création des candidatures...")
    c1 = Candidature.objects.create(
        nom='Etoa', prenom='Paul', email='p.etoa@gmail.com', telephone='677000111', 
        specialite='Réseaux et Télécoms', niveau='Licence 3', statut='EN_ATTENTE'
    )
    c2 = Candidature.objects.create(
        nom='Bella', prenom='Alice', email='a.bella@outlook.com', telephone='699111222', 
        specialite='Design UI/UX', niveau='Master 2', statut='EN_ATTENTE'
    )
    c3 = Candidature.objects.create(
        nom='Kamga', prenom='Junior', email='j.kamga@yahoo.fr', telephone='655333444', 
        specialite='Cyber-sécurité', niveau='Ingénieur 4', statut='REFUSE'
    )

    # 3. Emploi du Temps (Semaine courante)
    print("Création de l'emploi du temps...")
    today = date.today()
    monday = today - timedelta(days=today.weekday())
    
    creneaux = [
        (time(8, 0), time(10, 0), 'Atelier Développement Web', 'Salle 201', 'ATELIER'),
        (time(10, 0), time(12, 0), 'Réunion de Suivi', 'Bureau Encadreur', 'ATELIER'),
        (time(12, 0), time(14, 0), 'Pause Déjeuner', 'Cafétéria', 'PAUSE'),
        (time(14, 0), time(17, 0), 'Travaux Pratiques Django', 'Laboratoire', 'ATELIER'),
    ]

    for i in range(5): # Lundi à Vendredi
        current_date = monday + timedelta(days=i)
        for start, end, titre, desc, ttype in creneaux:
            EmploiDuTemps.objects.create(
                encadreur=enc_profil,
                stagiaire=sta_profil,
                titre=titre,
                description=desc,
                type_activite=ttype,
                date=current_date,
                heure_debut=start,
                heure_fin=end
            )

    # 4. Évaluations et Résultats
    print("Création des évaluations...")
    eval1 = Evaluation.objects.create(
        encadreur=enc_profil,
        titre='Algorithmique et Structures de Données',
        date=monday - timedelta(days=7),
        heure_debut=time(10, 0),
        heure_fin=time(12, 0)
    )
    ResultatEvaluation.objects.create(evaluation=eval1, stagiaire=sta_profil, note=16.5, soumis=True)

    eval2 = Evaluation.objects.create(
        encadreur=enc_profil,
        titre='Bases de Données SQL',
        date=monday + timedelta(days=2),
        heure_debut=time(14, 0),
        heure_fin=time(16, 0)
    )
    # Pas encore de résultat pour celle-ci

    # 5. Documents
    print("Création des documents...")
    # Simulation de fichiers (chemins fictifs mais valides pour la base)
    Document.objects.create(titre='Rapport de stage - Semaine 1', fichier='documents/rapport1.pdf', proprietaire=sta_user, destinataire=enc_user)
    Document.objects.create(titre='Guide Interne SYGESTA', fichier='documents/guide.pdf', proprietaire=admin, destinataire=sta_user)

    print("Seed terminé avec succès !")

if __name__ == "__main__":
    seed()
