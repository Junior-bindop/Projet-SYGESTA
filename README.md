# SYGESTA - Système de Gestion des Stagiaires

Bienvenue dans l'application SYGESTA. Ce document explique comment lancer l'application dans différents scénarios.

## 🚀 Lancement Rapide (Windows)

Utilisez le script `Lancer_SYGESTA.bat` à la racine pour démarrer automatiquement le Backend et le Frontend.

---

## 🛠️ Installation & Premier Lancement (Avec Internet)

Si c'est la première fois ou si vous avez ajouté des dépendances :

### 1. Backend (Django)
```bash
cd Projet/APPLICATION
..\env\Scripts\pip install -r requirements.txt
..\env\Scripts\python manage.py migrate
..\env\Scripts\python manage.py runserver
```

### 2. Frontend (React/Vite)
```bash
cd frontend
npm install
npm run dev
```

---

## 💻 Développement Local (Hors-Ligne)

Si les dépendances sont déjà installées :

### 1. Backend
```bash
cd Projet/APPLICATION
..\env\Scripts\python manage.py runserver
```

### 2. Frontend
```bash
cd frontend
npm run dev
```

---

## 🔑 Identifiants de Test

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **Admin** | `admin@sygalin.com` | `admin123` |
| **Encadreur** | `encadreur@sygalin.com` | `pass123` |
| **Stagiaire** | `stagiaire@sygalin.com` | `pass123` |

---

## 🎨 Branding
- **Nom** : SYGESTA
- **Logo** : Disponible dans `/frontend/public/logo_sygesta.png`
