from __future__ import annotations

from rest_framework import permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsAdminOrMentor
from core.viewsets import AuditedModelViewSet

from .models import Notification
from .serializers import NotificationSerializer
from .services import generate_notifications


class NotificationViewSet(AuditedModelViewSet):
    serializer_class = NotificationSerializer
    queryset = Notification.objects.select_related("user").all()
    audit_entity_type = "notification"
    filterset_fields = ("is_read",)
    search_fields = ("title", "message")
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # A notification is a personal inbox item — every user (including admins)
        # sees only the notifications addressed to them.
        return super().get_queryset().filter(user=self.request.user)

    @action(detail=False, methods=["post"], permission_classes=[IsAdminOrMentor])
    def generate(self, request):
        """Admin/mentor: (re)generate reminder & attention notifications."""
        created = generate_notifications()
        return Response({"created": created})

    @action(detail=False, methods=["post"], url_path="mark-all-read")
    def mark_all_read(self, request):
        updated = self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({"updated": updated})
