from __future__ import annotations

from rest_framework import permissions

from core.permissions import IsAdminOrMentor, IsParticipantRole
from core.viewsets import AuditedModelViewSet

from .models import Goal
from .serializers import GoalSerializer


class GoalViewSet(AuditedModelViewSet):
    serializer_class = GoalSerializer
    queryset = Goal.objects.select_related("participant", "created_by").all()
    audit_entity_type = "goal"
    filterset_fields = ("priority", "status", "participant")
    search_fields = ("title", "description", "participant__project_title")
    ordering_fields = ("target_date", "created_at", "progress_percentage")

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsAdminOrMentor()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if user.is_superuser or getattr(user, "role", None) == "admin":
            return queryset
        if getattr(user, "role", None) == "mentor":
            return queryset.filter(participant__mentor_assignments__mentor=user).distinct()
        if getattr(user, "role", None) == "participant":
            return queryset.filter(participant__linked_user=user)
        return queryset.none()

    def perform_create(self, serializer):
        instance = serializer.save(created_by=self.request.user)
        self._log_action("create", instance)
