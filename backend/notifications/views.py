from __future__ import annotations

from rest_framework import permissions

from core.viewsets import AuditedModelViewSet

from .models import Notification
from .serializers import NotificationSerializer


class NotificationViewSet(AuditedModelViewSet):
    serializer_class = NotificationSerializer
    queryset = Notification.objects.select_related("user").all()
    audit_entity_type = "notification"
    filterset_fields = ("is_read", "user")
    search_fields = ("title", "message")
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser or getattr(user, "role", None) == "admin":
            return super().get_queryset()
        return super().get_queryset().filter(user=user)
