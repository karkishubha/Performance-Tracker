from __future__ import annotations

from rest_framework import serializers

from accounts.serializers import UserSerializer
from .models import ParticipantProfile


class ParticipantProfileSerializer(serializers.ModelSerializer):
    linked_user = UserSerializer(read_only=True)

    class Meta:
        model = ParticipantProfile
        fields = "__all__"
