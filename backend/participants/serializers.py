from __future__ import annotations

from django.db import transaction
from rest_framework import serializers

from accounts.models import User
from accounts.serializers import UserSerializer
from .models import ParticipantProfile, ProgressTrackingForm


class ParticipantProfileSerializer(serializers.ModelSerializer):
    linked_user = UserSerializer(read_only=True)

    # Write-only fields for user creation
    first_name = serializers.CharField(write_only=True, required=False)
    last_name = serializers.CharField(write_only=True, required=False)
    email = serializers.EmailField(write_only=True, required=False)
    password = serializers.CharField(write_only=True, required=False, min_length=8)

    class Meta:
        model = ParticipantProfile
        fields = "__all__"
        read_only_fields = ("id", "participant_id", "created_at", "updated_at")

    def validate_email(self, value):
        # On create, email is required and must be unique
        if self.instance is None and User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate(self, attrs):
        if self.instance is None:
            # Creating — require user fields
            for field in ("first_name", "last_name", "email", "password"):
                if not attrs.get(field):
                    raise serializers.ValidationError({field: "This field is required when creating a participant."})
        return attrs

    def create(self, validated_data):
        first_name = validated_data.pop("first_name")
        last_name = validated_data.pop("last_name")
        email = validated_data.pop("email")
        password = validated_data.pop("password")

        with transaction.atomic():
            user = User.objects.create_user(
                email=email,
                first_name=first_name,
                last_name=last_name,
                role="participant",
                password=password,
            )
            profile = ParticipantProfile.objects.create(linked_user=user, **validated_data)
        return profile

    def update(self, instance, validated_data):
        # Strip out user fields — password never updated here
        validated_data.pop("password", None)
        first_name = validated_data.pop("first_name", None)
        last_name = validated_data.pop("last_name", None)
        email = validated_data.pop("email", None)

        with transaction.atomic():
            # Update user fields if provided
            user = instance.linked_user
            changed = False
            if first_name is not None:
                user.first_name = first_name
                changed = True
            if last_name is not None:
                user.last_name = last_name
                changed = True
            if email is not None and email != user.email:
                if User.objects.filter(email=email).exclude(pk=user.pk).exists():
                    raise serializers.ValidationError({"email": "A user with this email already exists."})
                user.email = email
                changed = True
            if changed:
                user.save()

            instance = super().update(instance, validated_data)
        return instance


class ProgressTrackingFormSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProgressTrackingForm
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at", "submission_date")
