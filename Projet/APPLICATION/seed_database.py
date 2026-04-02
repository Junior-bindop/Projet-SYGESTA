# -*- coding: utf-8 -*-
"""
Script de peuplement de la base de donnees SYGESTA
Usage: python seed_database.py
"""
import os
import sys
import io
import django

# Fix Windows console encoding
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'APPLICATION.settings')
django.setup()

from datetime import date, time, timedelta
from SYGESTA.models import (
    User, ProfilEncadreur, ProfilStagiaire, Candidature,
    Evaluation, ResultatEvaluation, EmploiDuTemps, Notification
)

print("\n" + "="*50)
print("    SYGESTA — PEUPLEMENT DE LA BASE DE DONNÉES")
print("="*50 + "\n")

today = date.today()
monday = today - timedelta(days=today.weekday())

# ─── 1. ADMINISTRATEUR ───────────────────────────────────
print("[ 1/7 ] Création de l'administrateur...")
admin, a_created = User.objects.get_or_create(
    email='admin@sygalin.cm',
    defaults={
        'first_name': 'Moïse',
        'last_name': 'KAMDEM',
        'role': 'ADMIN',
        'telephone': '+237 699 000 001',
        'is_staff': True,
        'is_superuser': True,
    }
)
if a_created:
    admin.set_password('Admin@2025')
    admin.save()
    print(f"  ✓ Admin créé → admin@sygalin.cm / Admin@2025")
else:
    print(f"  → Admin déjà existant ({admin.email})")

# ─── 2. ENCADREURS ───────────────────────────────────────
print("\n[ 2/7 ] Création des encadreurs...")
enc_data = [
    {'email': 'paul.mbida@sygalin.cm',  'first_name': 'Paul',        'last_name': 'MBIDA',    'telephone': '+237 677 111 222', 'fonction': 'Ingénieur Logiciel Senior'},
    {'email': 'claire.ekoa@sygalin.cm', 'first_name': 'Claire',      'last_name': 'EKOA',     'telephone': '+237 699 333 444', 'fonction': 'Chef de Projet Digital'},
    {'email': 'jp.nkoa@sygalin.cm',     'first_name': 'Jean-Pierre', 'last_name': 'NKOA',     'telephone': '+237 655 555 666', 'fonction': 'Analyste Systèmes & Réseaux'},
]
encadreurs = []
for e in enc_data:
    user, created = User.objects.get_or_create(email=e['email'], defaults={
        'first_name': e['first_name'], 'last_name': e['last_name'],
        'telephone': e['telephone'], 'role': 'ENCADREUR',
    })
    if created:
        user.set_password('Encadreur@2025')
        user.save()
    profil, _ = ProfilEncadreur.objects.get_or_create(user=user, defaults={
        'fonction': e['fonction'], 'est_libre': True,
    })
    encadreurs.append(profil)
    status = "créé" if created else "existant"
    print(f"  ✓ {user.get_full_name()} ({e['fonction']}) — {status}")

# ─── 3. STAGIAIRES ───────────────────────────────────────
print("\n[ 3/7 ] Création des stagiaires...")
stag_data = [
    {'email': 'alice.fouda@etudiant.cm',    'first_name': 'Alice',    'last_name': 'FOUDA',     'telephone': '+237 695 100 200', 'niveau': 'Master 1',   'filiere': 'Génie Logiciel',          'theme': "Développement d'une API REST avec Django",           'enc_idx': 0, 'statut': 'ACTIF'},
    {'email': 'boris.tankeu@etudiant.cm',   'first_name': 'Boris',    'last_name': 'TANKEU',    'telephone': '+237 677 200 300', 'niveau': 'Licence 3',  'filiere': 'Réseaux & Télécoms',      'theme': "Configuration d'un VPN d'entreprise",                'enc_idx': 1, 'statut': 'ACTIF'},
    {'email': 'carole.mbem@etudiant.cm',    'first_name': 'Carole',   'last_name': 'MBEM',      'telephone': '+237 699 300 400', 'niveau': 'Master 2',   'filiere': 'Intelligence Artificielle','theme': "Modèle ML de détection de fraudes bancaires",        'enc_idx': 2, 'statut': 'ACTIF'},
    {'email': 'david.atangana@etudiant.cm', 'first_name': 'David',    'last_name': 'ATANGANA',  'telephone': '+237 655 400 500', 'niveau': 'Master 1',   'filiere': 'Sécurité Informatique',   'theme': "Audit de sécurité réseau en entreprise",             'enc_idx': 0, 'statut': 'ACTIF'},
    {'email': 'emma.simo@etudiant.cm',      'first_name': 'Emma',     'last_name': 'SIMO',      'telephone': '+237 695 500 600', 'niveau': 'Licence 3',  'filiere': 'Développement Web',       'theme': "Création d'une plateforme e-commerce React",         'enc_idx': 1, 'statut': 'ACTIF'},
]
stagiaires = []
for s in stag_data:
    user, created = User.objects.get_or_create(email=s['email'], defaults={
        'first_name': s['first_name'], 'last_name': s['last_name'],
        'telephone': s['telephone'], 'role': 'STAGIAIRE',
    })
    if created:
        user.set_password('Stagiaire@2025')
        user.save()
    profil, _ = ProfilStagiaire.objects.get_or_create(user=user, defaults={
        'encadreur': encadreurs[s['enc_idx']],
        'niveau': s['niveau'], 'filiere': s['filiere'],
        'theme': s['theme'],
        'date_debut': today - timedelta(days=30),
        'date_fin': today + timedelta(days=60),
        'statut': s['statut'],
    })
    stagiaires.append(profil)
    status = "créé" if created else "existant"
    print(f"  ✓ {user.get_full_name()} ({s['filiere']}) — {status}")

# ─── 4. CANDIDATURES ─────────────────────────────────────
print("\n[ 4/7 ] Création des candidatures...")
cand_data = [
    {'nom': 'BEYALA',  'prenom': 'François', 'email': 'f.beyala@gmail.com',   'telephone': '+237 695 600 700', 'specialite': 'Statistiques & Probabilités', 'niveau': 'Licence 3'},
    {'nom': 'NKENGNI', 'prenom': 'Grace',    'email': 'g.nkengni@gmail.com',  'telephone': '+237 677 700 800', 'specialite': 'Big Data & Analytics',       'niveau': 'Master 1'},
    {'nom': 'TCHINDA', 'prenom': 'Henri',    'email': 'h.tchinda@gmail.com',  'telephone': '+237 699 800 900', 'specialite': 'Administration Réseaux',     'niveau': 'Licence 3'},
]
for c in cand_data:
    if not Candidature.objects.filter(email=c['email']).exists():
        obj = Candidature(
            nom=c['nom'], prenom=c['prenom'], email=c['email'],
            telephone=c['telephone'], specialite=c['specialite'],
            niveau=c['niveau'], statut='EN_ATTENTE',
        )
        # Fake file paths for demo (bypass required file uploads)
        obj.lettre_recommandation = 'candidatures/lettres/demo_lettre.pdf'
        obj.demande_stage         = 'candidatures/demandes/demo_demande.pdf'
        obj.cv                    = 'candidatures/cvs/demo_cv.pdf'
        obj.certificat_scolarite  = 'candidatures/certificats/demo_cert.pdf'
        obj.save()
        print(f"  ✓ Candidature : {c['prenom']} {c['nom']} ({c['specialite']})")
    else:
        print(f"  → Candidature déjà existante : {c['email']}")

# ─── 5. ÉVALUATIONS ──────────────────────────────────────
print("\n[ 5/7 ] Création des évaluations...")
eval1, created = Evaluation.objects.get_or_create(
    titre='Évaluation Théorique Q1',
    defaults={
        'encadreur': encadreurs[0],
        'date': today + timedelta(days=8),
        'heure_debut': time(8, 0), 'heure_fin': time(10, 0),
    }
)
if created: print(f"  ✓ {eval1.titre}")

eval2, created = Evaluation.objects.get_or_create(
    titre='Contrôle Pratique Python',
    defaults={
        'encadreur': encadreurs[2],
        'date': today + timedelta(days=13),
        'heure_debut': time(14, 0), 'heure_fin': time(16, 0),
    }
)
if created: print(f"  ✓ {eval2.titre}")

# ─── 6. RÉSULTATS D'ÉVALUATION ───────────────────────────
print("\n[ 6/7 ] Création des résultats...")
res_data = [
    (eval1, stagiaires[0], 16.5),
    (eval1, stagiaires[1], 12.0),
    (eval1, stagiaires[3], 14.0),
    (eval2, stagiaires[2], 18.0),
    (eval2, stagiaires[4], 11.5),
]
for ev, stag, note in res_data:
    res, created = ResultatEvaluation.objects.get_or_create(
        evaluation=ev, stagiaire=stag,
        defaults={'note': note, 'soumis': True}
    )
    if created:
        print(f"  ✓ {stag.user.get_full_name()} → {ev.titre} : {note}/20")

# ─── 7. EMPLOI DU TEMPS (semaine courante) ───────────────
print("\n[ 7/7 ] Création de l'emploi du temps...")
empl_data = [
    (encadreurs[0], 'Atelier Django REST',    'Introduction aux API REST avec Django',  'ATELIER', 0, time(8,0),  time(10,0)),
    (encadreurs[1], 'Séance React.js',        'Composants et état avec React',          'ATELIER', 1, time(10,0), time(12,0)),
    (encadreurs[2], 'Évaluation Réseaux',     'Contrôle sur les protocoles TCP/IP',     'EVAL',    2, time(14,0), time(16,0)),
    (encadreurs[0], 'Pause Déjeuner',         'Pause collective',                       'PAUSE',   3, time(12,0), time(14,0)),
    (encadreurs[1], 'Workshop Cybersécurité', 'Introduction à la cybersécurité',        'ATELIER', 4, time(8,0),  time(10,0)),
    (encadreurs[2], 'Atelier IA Pratique',    'Hands-on avec scikit-learn',             'ATELIER', 0, time(10,0), time(12,0)),
    (encadreurs[0], 'Revue de code',          'Code review et bonnes pratiques Git',    'ATELIER', 2, time(8,0),  time(10,0)),
]
for enc, titre, desc, type_act, day_off, h_deb, h_fin in empl_data:
    target_date = monday + timedelta(days=day_off)
    emp, created = EmploiDuTemps.objects.get_or_create(
        encadreur=enc, date=target_date, heure_debut=h_deb,
        defaults={'titre': titre, 'description': desc, 'type_activite': type_act, 'heure_fin': h_fin, 'stagiaire': None}
    )
    if created:
        print(f"  ✓ {titre} — {target_date} {h_deb}")

print("\n" + "="*50)
print("  PEUPLEMENT TERMINÉ AVEC SUCCÈS !")
print("="*50)
print()
print("  IDENTIFIANTS DE CONNEXION :")
print("  ┌─────────────────────────────────────────────┐")
print("  │ ADMIN     : admin@sygalin.cm / Admin@2025   │")
print("  │ ENCADREUR : paul.mbida@sygalin.cm           │")
print("  │             / Encadreur@2025                │")
print("  │ STAGIAIRE : alice.fouda@etudiant.cm         │")
print("  │             / Stagiaire@2025                │")
print("  └─────────────────────────────────────────────┘")
print()
