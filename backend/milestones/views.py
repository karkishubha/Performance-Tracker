from __future__ import annotations

from rest_framework import permissions

from core.permissions import IsAdminOrMentor
from core.viewsets import AuditedModelViewSet

from .models import Milestone
from .serializers import MilestoneSerializer


class MilestoneViewSet(AuditedModelViewSet):
    serializer_class = MilestoneSerializer
    queryset = Milestone.objects.select_related("participant").all()
    audit_entity_type = "milestone"
    filterset_fields = ("status", "participant")
    search_fields = ("milestone_title", "description")

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsAdminOrMentor()]
        return [permissions.IsAuthenticated()]
