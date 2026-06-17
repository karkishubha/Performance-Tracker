from __future__ import annotations

from rest_framework import serializers

from .models import MentorAssignment, MentorNote, ProgressUpdate


class MentorAssignmentSerializer(serializers.ModelSerializer):
    mentor_name = serializers.SerializerMethodField()
    participant_name = serializers.SerializerMethodField()

    class Meta:
        model = MentorAssignment
        fields = "__all__"
        read_only_fields = ("id", "assigned_date", "created_at", "updated_at")

    def get_mentor_name(self, obj) -> str:
        return obj.mentor.get_full_name() if obj.mentor_id else ""

    def get_participant_name(self, obj) -> str:
        return obj.participant.linked_user.get_full_name() if obj.participant_id else ""


class ProgressUpdateSerializer(serializers.ModelSerializer):
    mentor_name = serializers.SerializerMethodField()

    class Meta:
        model = ProgressUpdate
        fields = "__all__"
        read_only_fields = ("id", "mentor", "update_date", "created_at", "updated_at")

    def get_mentor_name(self, obj) -> str:
        return obj.mentor.get_full_name() if obj.mentor_id else ""


class MentorNoteSerializer(serializers.ModelSerializer):
    mentor_name = serializers.SerializerMethodField()

    class Meta:
        model = MentorNote
        fields = "__all__"
        read_only_fields = ("id", "mentor", "created_at", "updated_at")

    def get_mentor_name(self, obj) -> str:
        return obj.mentor.get_full_name() if obj.mentor_id else ""
