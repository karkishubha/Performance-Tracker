from __future__ import annotations

from rest_framework import permissions

from core.permissions import IsAdminOrMentor, IsParticipantRole
from core.viewsets import AuditedModelViewSet

from .models import ParticipantProfile
from .serializers import ParticipantProfileSerializer


class ParticipantProfileViewSet(AuditedModelViewSet):
    serializer_class = ParticipantProfileSerializer
    queryset = ParticipantProfile.objects.select_related("linked_user").all()
    audit_entity_type = "participant"
    filterset_fields = ("current_status", "thematic_area", "district")
    search_fields = ("project_title", "organization_name", "linked_user__first_name", "linked_user__last_name")
    ordering_fields = ("created_at", "start_date", "end_date")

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
            return queryset.filter(mentor_assignments__mentor=user).distinct()
        if getattr(user, "role", None) == "participant":
            return queryset.filter(linked_user=user)
        return queryset.none()
