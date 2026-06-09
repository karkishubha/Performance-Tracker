from __future__ import annotations

from django.conf import settings
from django.db import models

from core.models import TimeStampedUUIDModel


class AuditLog(TimeStampedUUIDModel):
    class Action(models.TextChoices):
        LOGIN = "login", "Login"
        UPDATE = "update", "Update"
        CREATE = "create", "Create"
        DELETE = "delete", "Delete"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="audit_logs")
    action = models.CharField(max_length=20, choices=Action.choices)
    entity_type = models.CharField(max_length=120)
    entity_id = models.CharField(max_length=120)
    timestamp = models.DateTimeField(auto_now_add=True)
    details = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self) -> str:
        return f"{self.action} {self.entity_type}:{self.entity_id}"
