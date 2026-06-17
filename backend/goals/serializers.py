from __future__ import annotations

from rest_framework import serializers

from activities.serializers import ActivitySerializer

from .models import Goal


class GoalSerializer(serializers.ModelSerializer):
    activities = ActivitySerializer(many=True, read_only=True)
    participant_name = serializers.SerializerMethodField()
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Goal
        fields = "__all__"
        read_only_fields = ("id", "created_by", "created_at", "updated_at")

    def get_participant_name(self, obj) -> str:
        return obj.participant.linked_user.get_full_name() if obj.participant_id else ""

    def get_created_by_name(self, obj) -> str:
        return obj.created_by.get_full_name() if obj.created_by_id else ""
