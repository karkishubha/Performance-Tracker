from __future__ import annotations

from rest_framework import serializers

from .models import Achievement


class AchievementSerializer(serializers.ModelSerializer):
    participant_name = serializers.SerializerMethodField()
    category_display = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = Achievement
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at")

    def get_participant_name(self, obj) -> str:
        return obj.participant.linked_user.get_full_name() if obj.participant_id else ""
