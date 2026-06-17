from __future__ import annotations

from rest_framework import serializers

from .models import Activity


class ActivitySerializer(serializers.ModelSerializer):
    goal_title = serializers.SerializerMethodField()

    class Meta:
        model = Activity
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at")

    def get_goal_title(self, obj) -> str:
        return obj.goal.title if obj.goal_id else ""
