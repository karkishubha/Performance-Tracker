from __future__ import annotations

from rest_framework import permissions

from core.permissions import IsAdminOrMentor
from core.viewsets import AuditedModelViewSet

from .models import Achievement
from .serializers import AchievementSerializer


class AchievementViewSet(AuditedModelViewSet):
    serializer_class = AchievementSerializer
    queryset = Achievement.objects.select_related("participant").all()
    audit_entity_type = "achievement"
    filterset_fields = ("category", "participant")
    search_fields = ("title", "description", "participant__project_title")
    ordering_fields = ("achievement_date", "created_at")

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
