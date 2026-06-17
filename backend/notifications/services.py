"""Notification generation from tracked program data.

Creates reminder notifications for upcoming/overdue activities, goals, and
milestones, plus attention flags for participants below the progress threshold.

Idempotent: notifications are keyed by (user, title), so re-running does not
create duplicates and preserves the read/unread state of existing ones.
"""
from __future__ import annotations

from datetime import timedelta

from django.db.models import Avg
from django.utils import timezone

from accounts.models import User
from activities.models import Activity
from goals.models import Goal
from milestones.models import Milestone
from participants.models import ParticipantProfile

from .models import Notification

SOON_DAYS = 7
ATTENTION_THRESHOLD = 40


def _notify(users, title: str, message: str) -> int:
    created = 0
    for user in users:
        if user is None:
            continue
        _, was_created = Notification.objects.get_or_create(
            user=user, title=title, defaults={"message": message}
        )
        if was_created:
            created += 1
    return created


def generate_notifications() -> int:
    """Generate notifications from current data. Returns count of new ones."""
    today = timezone.localdate()
    soon = today + timedelta(days=SOON_DAYS)
    admins = list(User.objects.filter(role="admin"))
    created = 0

    # Activities — overdue or due soon (not completed)
    for a in Activity.objects.select_related("goal__participant__linked_user").exclude(status="completed"):
        if not a.due_date:
            continue
        puser = a.goal.participant.linked_user
        name = puser.get_full_name()
        recipients = [puser, *admins]
        if a.due_date < today:
            created += _notify(
                recipients,
                f"Overdue activity: {a.title} ({name})",
                f'Activity "{a.title}" was due on {a.due_date} and is not yet completed.',
            )
        elif a.due_date <= soon:
            created += _notify(
                recipients,
                f"Activity due soon: {a.title} ({name})",
                f'Activity "{a.title}" is due on {a.due_date}.',
            )

    # Goals — overdue (not completed)
    for g in Goal.objects.select_related("participant__linked_user").exclude(status="completed"):
        if g.target_date and g.target_date < today:
            puser = g.participant.linked_user
            created += _notify(
                [puser, *admins],
                f"Overdue goal: {g.title} ({puser.get_full_name()})",
                f'Goal "{g.title}" had a target date of {g.target_date} and is not yet completed.',
            )

    # Milestones — overdue or approaching (still pending)
    for m in Milestone.objects.select_related("participant__linked_user").filter(status="pending"):
        if not m.target_date:
            continue
        puser = m.participant.linked_user
        recipients = [puser, *admins]
        if m.target_date < today:
            created += _notify(
                recipients,
                f"Milestone overdue: {m.milestone_title} ({puser.get_full_name()})",
                f'Milestone "{m.milestone_title}" target date {m.target_date} has passed.',
            )
        elif m.target_date <= soon:
            created += _notify(
                recipients,
                f"Milestone approaching: {m.milestone_title} ({puser.get_full_name()})",
                f'Milestone "{m.milestone_title}" is due on {m.target_date}.',
            )

    # Attention flags — participants below the progress threshold (admins only)
    for p in ParticipantProfile.objects.select_related("linked_user").all():
        agg = p.goals.aggregate(avg=Avg("progress_percentage"))
        pct = round(agg["avg"] or 0)
        if pct < ATTENTION_THRESHOLD:
            created += _notify(
                admins,
                f"Needs attention: {p.linked_user.get_full_name()}",
                f"{p.linked_user.get_full_name()} is at {pct}% average goal progress (below {ATTENTION_THRESHOLD}%).",
            )

    return created
