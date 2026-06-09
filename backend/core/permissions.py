from __future__ import annotations

from rest_framework.permissions import BasePermission


class HasRole(BasePermission):
    allowed_roles: tuple[str, ...] = ()

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_superuser or user.role in self.allowed_roles))


class IsAdminRole(HasRole):
    allowed_roles = ("admin",)


class IsMentorRole(HasRole):
    allowed_roles = ("mentor",)


class IsParticipantRole(HasRole):
    allowed_roles = ("participant",)


class IsAdminOrMentor(HasRole):
    allowed_roles = ("admin", "mentor")
