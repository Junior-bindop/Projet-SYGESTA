from rest_framework import serializers
from .models import Candidature, User, ProfilStagiaire, ProfilEncadreur, EmploiDuTemps, Evaluation, ResultatEvaluation, Document, Notification

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'role', 'telephone', 'photo', 'password']
        
    def create(self, validated_data):
        password = validated_data.pop('password', 'password123')
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        return user

class CandidatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = Candidature
        fields = '__all__'
        read_only_fields = ['statut', 'date_soumission', 'date_modification']

    def validate(self, attrs):
        # Si c'est une création (pas d'instance) et que l'email existe déjà,
        # on attache l'instance existante au serializer pour forcer une "mise à jour".
        if not self.instance:
            email = attrs.get('email')
            if email:
                existing = Candidature.objects.filter(email=email).first()
                if existing:
                    self.instance = existing
                    
        # Vérification optionnelle de l'extension (anti-bricolo)
        # Mais DRF le fait via des FileField validators en theorie
        for field in ['lettre_recommandation', 'demande_stage', 'cv', 'certificat_scolarite']:
            file_obj = attrs.get(field)
            if file_obj and not file_obj.name.lower().endswith('.pdf'):
                raise serializers.ValidationError({field: "Le fichier doit être au format PDF."})
                
        return attrs

    def create(self, validated_data):
        if self.instance:
            return self.update(self.instance, validated_data)
        return super().create(validated_data)

class ProfilStagiaireSerializer(serializers.ModelSerializer):
    user_nom = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    encadreur_nom = serializers.CharField(source='encadreur.user.get_full_name', read_only=True)
    class Meta:
        model = ProfilStagiaire
        fields = '__all__'

class ProfilEncadreurSerializer(serializers.ModelSerializer):
    user_nom = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_telephone = serializers.CharField(source='user.telephone', read_only=True)
    class Meta:
        model = ProfilEncadreur
        fields = '__all__'

class EmploiDuTempsSerializer(serializers.ModelSerializer):
    stagiaire_nom = serializers.CharField(source='stagiaire.user.get_full_name', read_only=True)
    class Meta:
        model = EmploiDuTemps
        fields = '__all__'

class EvaluationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Evaluation
        fields = '__all__'

class ResultatEvaluationSerializer(serializers.ModelSerializer):
    evaluation_titre = serializers.CharField(source='evaluation.titre', read_only=True)
    evaluation_date = serializers.DateField(source='evaluation.date', read_only=True)
    stagiaire_nom = serializers.CharField(source='stagiaire.user.get_full_name', read_only=True)
    class Meta:
        model = ResultatEvaluation
        fields = '__all__'

class DocumentSerializer(serializers.ModelSerializer):
    proprietaire_nom = serializers.CharField(source='proprietaire.first_name', read_only=True)
    class Meta:
        model = Document
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
