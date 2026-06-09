from __future__ import annotations

from rest_framework import permissions

from core.permissions import IsAdminOrMentor
from core.viewsets import AuditedModelViewSet

from .models import MentorAssignment, MentorNote, ProgressUpdate
from .serializers import MentorAssignmentSerializer, MentorNoteSerializer, ProgressUpdateSerializer


class MentorAssignmentViewSet(AuditedModelViewSet):
    serializer_class = MentorAssignmentSerializer
    queryset = MentorAssignment.objects.select_related("mentor", "participant").all()
    audit_entity_type = "mentor_assignment"
    filterset_fields = ("mentor", "participant")
    search_fields = ("mentor__first_name", "mentor__last_name", "participant__project_title")

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsAdminOrMentor()]
        return [permissions.IsAuthenticated()]


class ProgressUpdateViewSet(AuditedModelViewSet):
    serializer_class = ProgressUpdateSerializer
    queryset = ProgressUpdate.objects.select_related("participant", "mentor").all()
    audit_entity_type = "progress_update"
    filterset_fields = ("participant", "mentor")
    search_fields = ("summary", "challenges", "lessons_learned", "next_steps")
    ordering_fields = ("update_date", "created_at")

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsAdminOrMentor()]
        return [permissions.IsAuthenticated()]


class MentorNoteViewSet(AuditedModelViewSet):
    serializer_class = MentorNoteSerializer
    queryset = MentorNote.objects.select_related("participant", "mentor").all()
    audit_entity_type = "mentor_note"
    filterset_fields = ("participant", "mentor")
    search_fields = ("note",)

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsAdminOrMentor()]
        return [permissions.IsAuthenticated()]
