import os
import django
import random
from datetime import date, timedelta, time

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'APPLICATION.settings')
django.setup()

from SYGESTA.models import User, ProfilEncadreur, ProfilStagiaire, Candidature, EmploiDuTemps, Evaluation, ResultatEvaluation, Document, Notification

def seed():
    print("Nettoyage de la base de données...")
    # Clean up existing data (except migrations/admin)
    Notification.objects.all().delete()
    Document.objects.all().delete()
    ResultatEvaluation.objects.all().delete()
    Evaluation.objects.all().delete()
    EmploiDuTemps.objects.all().delete()
    ProfilStagiaire.objects.all().delete()
    ProfilEncadreur.objects.all().delete()
    Candidature.objects.all().delete()
    User.objects.exclude(is_superuser=True).delete()

    print("Création des utilisateurs...")
    # 1. Admin
    admin_email = "admin@sygesta.com"
    if not User.objects.filter(email=admin_email).exists():
        User.objects.create_superuser(email=admin_email, password="adminpassword", first_name="Admin", last_name="SYGESTA")
    admin = User.objects.get(email=admin_email)

    # 2. Encadreurs
    enc_data = [
        ("Jean", "Dupont", "jean.dupont@sygesta.com", "Chef de Projet IT"),
        ("Alice", "Merveille", "alice.m@sygesta.com", "Ingénieur Réseau"),
        ("Marc", "Zucker", "marc.z@sygesta.com", "Développeur Senior"),
    ]
    encadreurs = []
    for f, l, e, func in enc_data:
        u = User.objects.get_or_create(email=e, defaults={'first_name': f, 'last_name': l, 'role': 'ENCADREUR'})[0]
        u.set_password("password123")
        u.save()
        p = ProfilEncadreur.objects.get_or_create(user=u, defaults={'fonction': func})[0]
        encadreurs.append(p)

    # 3. Candidatures
    cand_data = [
        ("Paul", "Biya", "paul@gmail.com", "677112233", "Génie Logiciel", "Master 1"),
        ("Marie", "Curie", "marie@gmail.com", "699001122", "Réseaux & Télécoms", "Licence 3"),
        ("Bill", "Gates", "bill@outlook.com", "655443322", "Data Science", "Master 2"),
        ("Ada", "Lovelace", "ada@computing.com", "688776655", "Intelligence Artificielle", "Master 1"),
    ]
    candidatures = []
    for f, l, e, t, s, n in cand_data:
        c = Candidature.objects.create(nom=l, prenom=f, email=e, telephone=t, specialite=s, niveau=n, statut='EN_ATTENTE')
        candidatures.append(c)

    # 4. Stagiaires
    st_data = [
        ("Junior", "Nteppe", "junior.nteppe@gmail.com", "Génie Logiciel", "Master 2", encadreurs[0]),
        ("Sophie", "Lambert", "sophie.l@gmail.com", "Marketing Digital", "Licence 3", encadreurs[1]),
    ]
    stagiaires = []
    for f, l, e, fil, niv, enc in st_data:
        u = User.objects.get_or_create(email=e, defaults={'first_name': f, 'last_name': l, 'role': 'STAGIAIRE'})[0]
        u.set_password("password123")
        u.save()
        p = ProfilStagiaire.objects.get_or_create(user=u, defaults={
            'niveau': niv, 
            'filiere': fil, 
            'encadreur': enc, 
            'statut': 'ACTIF',
            'date_debut': date.today() - timedelta(days=30),
            'date_fin': date.today() + timedelta(days=60),
            'theme': f"Optimisation de {fil} chez SYGESTA"
        })[0]
        stagiaires.append(p)

    # 5. Global Schedule (Emploi du temps)
    print("Création de l'emploi du temps global...")
    days = [date.today() + timedelta(days=i) for i in range(5)] # Next 5 days
    slots = [
        (time(8, 0), time(10, 0), "Développement Frontend", "ATELIER"),
        (time(10, 0), time(12, 0), "Réunion d'équipe", "ATELIER"),
        (time(14, 0), time(17, 0), "Travaux dirigés / QCM", "ATELIER"),
    ]
    for d in days:
        for start, end, title, type_act in slots:
            EmploiDuTemps.objects.create(
                encadreur=encadreurs[0],
                stagiaire=None, # Global
                titre=title,
                description="Session de travail SYGESTA",
                type_activite=type_act,
                date=d,
                heure_debut=start,
                heure_fin=end
            )

    # 6. Evaluations
    eval1 = Evaluation.objects.create(
        encadreur=encadreurs[0],
        titre="QCM React & Django",
        date=date.today() + timedelta(days=2),
        heure_debut=time(14, 0),
        heure_fin=time(16, 0),
        questions_json={"q1": "C'est quoi un Hook ?", "q2": "Expliquez le cycle de vie Django."}
    )

    # 7. Resultats
    for s in stagiaires:
        ResultatEvaluation.objects.create(
            evaluation=eval1,
            stagiaire=s,
            note=random.randint(12, 18),
            soumis=True
        )

    # 8. Documents
    Document.objects.create(
        titre="Contrat de Stage - Junior",
        fichier="documents/contrat_junior.pdf",
        proprietaire=admin,
        destinataire=stagiaires[0].user,
        signe=True
    )
    Document.objects.create(
        titre="Rapport Mensuel - Sophie",
        fichier="documents/rapport_sophie.pdf",
        proprietaire=stagiaires[1].user,
        destinataire=encadreurs[1].user
    )

    print("Seed terminé avec succès !")

if __name__ == "__main__":
    seed()
