from __future__ import annotations

from django.contrib.auth.signals import user_logged_in
from django.dispatch import receiver

from audit_logs.models import AuditLog


@receiver(user_logged_in)
def log_user_login(sender, request, user, **kwargs):
    AuditLog.objects.create(
        user=user,
        action="login",
        entity_type="auth",
        entity_id=str(user.pk),
        details={"ip_address": request.META.get("REMOTE_ADDR")},
    )
