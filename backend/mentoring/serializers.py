from __future__ import annotations

from rest_framework import serializers

from .models import MentorAssignment, MentorNote, ProgressUpdate


class MentorAssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = MentorAssignment
        fields = "__all__"


class ProgressUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProgressUpdate
        fields = "__all__"


class MentorNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = MentorNote
        fields = "__all__"
