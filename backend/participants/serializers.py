from __future__ import annotations

import re
from datetime import date

from django.db import transaction
from rest_framework import serializers

from accounts.models import User
from accounts.serializers import UserSerializer
from .models import ParticipantProfile, ProgressTrackingForm

PARTICIPANT_EMAIL_DOMAIN = "aln.org"


def _slug_name(value: str) -> str:
    return re.sub(r"[^a-z0-9]", "", (value or "").lower())


def generate_unique_email(first_name: str, last_name: str) -> str:
    """Build a unique participant login email from their name."""
    base = ".".join(part for part in (_slug_name(first_name), _slug_name(last_name)) if part) or "participant"
    email = f"{base}@{PARTICIPANT_EMAIL_DOMAIN}"
    counter = 1
    while User.objects.filter(email__iexact=email).exists():
        counter += 1
        email = f"{base}{counter}@{PARTICIPANT_EMAIL_DOMAIN}"
    return email


def generate_password(first_name: str, year: int) -> str:
    """Build a memorable password that includes the participant's name."""
    name = (first_name or "Aln").strip().capitalize()
    password = f"{name}@{year}"
    if len(password) < 8:  # guard against very short names
        password = f"{name}@aln{year}"
    return password


class ParticipantProfileSerializer(serializers.ModelSerializer):
    linked_user = UserSerializer(read_only=True)

    # Write-only fields for user creation. Email/password are auto-generated
    # from the participant's name when not supplied by the admin.
    first_name = serializers.CharField(write_only=True, required=False)
    last_name = serializers.CharField(write_only=True, required=False)
    email = serializers.EmailField(write_only=True, required=False)
    password = serializers.CharField(write_only=True, required=False, min_length=8)

    class Meta:
        model = ParticipantProfile
        fields = "__all__"
        read_only_fields = ("id", "participant_id", "created_at", "updated_at")

    def validate_email(self, value):
        if self.instance is None and value and User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate(self, attrs):
        if self.instance is None:
            # Only the name is required; email + password are auto-generated.
            for field in ("first_name", "last_name"):
                if not attrs.get(field):
                    raise serializers.ValidationError({field: "This field is required when creating a participant."})
        return attrs

    def create(self, validated_data):
        first_name = validated_data.pop("first_name")
        last_name = validated_data.pop("last_name")
        email = validated_data.pop("email", None) or generate_unique_email(first_name, last_name)
        year = validated_data.get("program_year") or date.today().year
        password = validated_data.pop("password", None) or generate_password(first_name, year)
        validated_data.pop("login_password", None)  # always set from the real password below

        with transaction.atomic():
            user = User.objects.create_user(
                email=email,
                first_name=first_name,
                last_name=last_name,
                role="participant",
                password=password,
            )
            profile = ParticipantProfile.objects.create(
                linked_user=user, login_password=password, **validated_data
            )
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

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # The login password is only visible to admin/mentor — never to participants.
        request = self.context.get("request")
        user = getattr(request, "user", None)
        is_staff = bool(user and (getattr(user, "is_superuser", False) or getattr(user, "role", None) in ("admin", "mentor")))
        if not is_staff:
            data.pop("login_password", None)
        return data


class ProgressTrackingFormSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProgressTrackingForm
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at", "submission_date")
