from __future__ import annotations

from rest_framework import permissions, viewsets
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from core.permissions import IsAdminOrMentor, IsParticipantRole, IsAdminRole
from core.viewsets import AuditedModelViewSet

from .models import ParticipantProfile, ProgressTrackingForm
from .serializers import ParticipantProfileSerializer, ProgressTrackingFormSerializer


class ParticipantProfileViewSet(AuditedModelViewSet):
    serializer_class = ParticipantProfileSerializer
    queryset = ParticipantProfile.objects.select_related("linked_user").all()
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    audit_entity_type = "participant"
    filterset_fields = ("current_status", "thematic_area", "district", "program_year")
    search_fields = ("project_title", "organization_name", "linked_user__first_name", "linked_user__last_name")
    ordering_fields = ("created_at", "start_date", "end_date", "program_year")

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsAdminRole()]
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

    def perform_destroy(self, instance):
        # Deleting a participant removes their linked user account too (which
        # cascades the profile and all related goals, activities, etc.).
        self._log_action("delete", instance)
        user = instance.linked_user
        instance.delete()
        if user is not None:
            user.delete()


class ProgressTrackingFormViewSet(viewsets.ModelViewSet):
    serializer_class = ProgressTrackingFormSerializer
    queryset = ProgressTrackingForm.objects.select_related("participant__linked_user").all()
    filterset_fields = ("participant",)
    ordering_fields = ("created_at", "submission_date")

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
