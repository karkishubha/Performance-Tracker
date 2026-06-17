"""Configure the single ALN admin account and remove any other staff accounts.

The admin can log in only with:
    email:    accountabliltylabnepal@org
    password: Aln@2026

Existing admin row is repurposed (not recreated) so all of its linked records
(progress updates, mentor notes, created goals) are preserved.

Run:  python setup_admin.py
"""
import os

import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from accounts.models import User

ADMIN_EMAIL = "accountabliltylabnepal@org"
ADMIN_PASSWORD = "Aln@2026"

# Pick an existing account to repurpose (prefer the target email, then any admin/superuser).
target = (
    User.objects.filter(email__iexact=ADMIN_EMAIL).first()
    or User.objects.filter(role="admin").order_by("date_joined").first()
    or User.objects.filter(is_superuser=True).order_by("date_joined").first()
)

if target is None:
    target = User.objects.create_superuser(
        email=ADMIN_EMAIL,
        password=ADMIN_PASSWORD,
        first_name="Accountability Lab",
        last_name="Nepal",
    )
    print(f"Created admin account: {target.email}")
else:
    target.email = ADMIN_EMAIL
    target.first_name = target.first_name or "Accountability Lab"
    target.last_name = target.last_name or "Nepal"
    target.role = User.Roles.ADMIN
    target.is_staff = True
    target.is_superuser = True
    target.is_active = True
    target.set_password(ADMIN_PASSWORD)
    target.save()
    print(f"Repurposed account into ALN admin: {target.email}")

# Remove any other staff/admin/mentor accounts — only the ALN admin may be staff.
others = User.objects.filter(is_staff=True).exclude(pk=target.pk) \
    | User.objects.filter(is_superuser=True).exclude(pk=target.pk) \
    | User.objects.filter(role__in=["admin", "mentor"]).exclude(pk=target.pk)
others = others.distinct()
removed = [u.email for u in others]
others.delete()

print(f"Removed {len(removed)} other staff/mentor account(s): {', '.join(removed) or 'none'}")
print(f"Admin login -> {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
