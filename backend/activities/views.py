from __future__ import annotations

from rest_framework import permissions

from core.permissions import IsAdminOrMentor
from core.viewsets import AuditedModelViewSet

from .models import Activity
from .serializers import ActivitySerializer


class ActivityViewSet(AuditedModelViewSet):
    serializer_class = ActivitySerializer
    queryset = Activity.objects.select_related("goal", "goal__participant").all()
    audit_entity_type = "activity"
    filterset_fields = ("status", "goal")
    search_fields = ("title", "description", "goal__title")
    ordering_fields = ("due_date", "created_at", "completion_percentage")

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
            return queryset.filter(goal__participant__mentor_assignments__mentor=user).distinct()
        if getattr(user, "role", None) == "participant":
            return queryset.filter(goal__participant__linked_user=user)
        return queryset.none()
