from __future__ import annotations

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from audit_logs.models import AuditLog


class AuditedModelViewSet(viewsets.ModelViewSet):
    permission_classes = (IsAuthenticated,)
    audit_entity_type: str | None = None

    def _log_action(self, action: str, instance) -> None:
        user = self.request.user if self.request.user.is_authenticated else None
        AuditLog.objects.create(
            user=user,
            action=action,
            entity_type=self.audit_entity_type or instance._meta.model_name,
            entity_id=str(instance.pk),
            details={"model": instance._meta.label},
        )

    def perform_create(self, serializer):
        instance = serializer.save()
        self._log_action("create", instance)

    def perform_update(self, serializer):
        instance = serializer.save()
        self._log_action("update", instance)

    def perform_destroy(self, instance):
        self._log_action("delete", instance)
        instance.delete()
