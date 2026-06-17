from __future__ import annotations

from rest_framework import serializers

from .models import Milestone


class MilestoneSerializer(serializers.ModelSerializer):
    participant_name = serializers.SerializerMethodField()

    class Meta:
        model = Milestone
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at")

    def get_participant_name(self, obj) -> str:
        return obj.participant.linked_user.get_full_name() if obj.participant_id else ""
