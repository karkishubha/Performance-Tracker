from __future__ import annotations

from rest_framework import permissions

from core.viewsets import AuditedModelViewSet

from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(AuditedModelViewSet):
    serializer_class = AuditLogSerializer
    queryset = AuditLog.objects.select_related("user").all()
    permission_classes = [permissions.IsAdminUser]
    audit_entity_type = "audit_log"
    filterset_fields = ("action", "entity_type", "user")
    search_fields = ("entity_type", "entity_id")

    def get_queryset(self):
        return super().get_queryset()
