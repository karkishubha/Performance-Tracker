from __future__ import annotations

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    password = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "phone_number",
            "role",
            "profile_image",
            "is_active",
            "is_staff",
            "created_at",
            "updated_at",
            "password",
        ]
        read_only_fields = ("id", "created_at", "updated_at")

    def get_password(self, obj):
        """Password hash only visible to admin users."""
        request = self.context.get("request")
        if request and hasattr(request, "user"):
            user = request.user
            if user.is_superuser or getattr(user, "role", None) == "admin":
                return "********"  # masked — never expose the real hash
        return None

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Strip password field entirely for non-admin
        if data.get("password") is None:
            data.pop("password", None)
        return data


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "role",
            "profile_image",
            "password",
        ]

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        return user


class LoginSerializer(TokenObtainPairSerializer):
    email = serializers.EmailField(required=True)
    username = None  # Override to use email instead
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Remove the username field from the serializer
        self.fields.pop('username', None)
    
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["email"] = user.email
        token["full_name"] = user.get_full_name()
        return token

    def validate(self, attrs):
        # Map email to username for the parent class validation
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            # Authenticate using email as username
            from django.contrib.auth import authenticate
            user = authenticate(username=email, password=password)
            if user is None:
                raise serializers.ValidationError({'detail': 'Invalid credentials.'})
            self.user = user
            attrs['username'] = email  # Set username for parent validation
        
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
