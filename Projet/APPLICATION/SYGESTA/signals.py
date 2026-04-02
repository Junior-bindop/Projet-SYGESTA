from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Candidature, User, ProfilStagiaire, Evaluation, Document, Notification, ProfilEncadreur
from django.core.mail import send_mail
from django.utils.crypto import get_random_string

@receiver(post_save, sender=Candidature)
def manage_candidature_status(sender, instance, created, **kwargs):
    if created:
        print(f"[SIMULATION EMAIL] Candidature reçue pour {instance.email}.")
        send_mail(
            subject='Confirmation de votre candidature - SYGALIN',
            message=f'Bonjour {instance.prenom}, votre dossier a bien été reçu. Nous vous recontacterons.',
            from_email='no-reply@sygalin.com',
            recipient_list=[instance.email],
            fail_silently=True,
        )
    else:
        if instance.statut == 'ACCEPTE':
            user, u_created = User.objects.get_or_create(
                email=instance.email,
                defaults={
                    'first_name': instance.prenom,
                    'last_name': instance.nom,
                    'telephone': instance.telephone,
                    'role': 'STAGIAIRE'
                }
            )
            
            if u_created:
                temp_password = get_random_string(length=10)
                user.set_password(temp_password)
                user.save()

                ProfilStagiaire.objects.get_or_create(
                    user=user,
                    candidature=instance,
                    niveau=instance.niveau,
                    filiere=instance.specialite,
                )

                # Notif In-App
                Notification.objects.create(
                    user=user,
                    titre="Bienvenue chez SYGALIN",
                    message="Votre candidature a été acceptée ! Bienvenue parmi nous."
                )

                print(f"[SIMULATION EMAIL] Compte créé pour {instance.email}. Mdp: {temp_password}")
                send_mail(
                    subject='Félicitations - Candidature stage acceptée',
                    message=f'Vos identifiants: \nEmail: {instance.email}\nMot de passe: {temp_password}',
                    from_email='no-reply@sygalin.com',
                    recipient_list=[instance.email],
                    fail_silently=True,
                )

@receiver(post_save, sender=Evaluation)
def notify_new_evaluation(sender, instance, created, **kwargs):
    if created:
        # On notifie tous les stagiaires (on pourrait filtrer par encadreur si besoin)
        stagiaires = User.objects.filter(role='STAGIAIRE')
        for s in stagiaires:
            Notification.objects.create(
                user=s,
                titre="Nouvelle évaluation",
                message=f"L'évaluation '{instance.titre}' a été programmée pour le {instance.date}."
            )

@receiver(post_save, sender=Document)
def notify_document_update(sender, instance, created, **kwargs):
    if not created:
        # Si le document est signé, on notifie le propriétaire
        if instance.signe:
            Notification.objects.create(
                user=instance.proprietaire,
                titre="Document signé",
                message=f"Votre document '{instance.titre}' a été signé par l'encadreur."
            )
