from __future__ import annotations

from django.db.models import Avg, Count, Q
from rest_framework import permissions, views
from rest_framework.response import Response

from achievements.models import Achievement
from goals.models import Goal
from milestones.models import Milestone
from mentoring.models import MentorNote, ProgressUpdate
from participants.models import ParticipantProfile

ATTENTION_THRESHOLD = 40


def _participant_progress(participant) -> int:
    """Average goal completion for a participant (0 when no goals)."""
    agg = participant.goals.aggregate(avg=Avg("progress_percentage"))
    return round(agg["avg"] or 0)


class DashboardView(views.APIView):
    """Role-aware dashboard aggregates computed from live data."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        role = getattr(user, "role", None)

        if role == "participant":
            return Response(self._participant_payload(user))
        # Admin and mentor share the same program-wide overview.
        year_param = request.query_params.get("year")
        year = int(year_param) if year_param and year_param.isdigit() else None
        return Response(self._admin_payload(year))

    def _admin_payload(self, year=None):
        # order_by("program_year") clears the model's default ordering, which would
        # otherwise inject created_at into the SELECT and break .distinct().
        available_years = sorted(
            ParticipantProfile.objects.order_by("program_year")
            .values_list("program_year", flat=True)
            .distinct(),
            reverse=True,
        )

        participant_qs = ParticipantProfile.objects.select_related("linked_user")
        goal_qs = Goal.objects.all()
        achievement_qs = Achievement.objects.all()
        update_qs = ProgressUpdate.objects.all()
        note_qs = MentorNote.objects.all()
        if year is not None:
            participant_qs = participant_qs.filter(program_year=year)
            goal_qs = goal_qs.filter(participant__program_year=year)
            achievement_qs = achievement_qs.filter(participant__program_year=year)
            update_qs = update_qs.filter(participant__program_year=year)
            note_qs = note_qs.filter(participant__program_year=year)

        participants = list(participant_qs.all())
        total = len(participants)
        active = sum(1 for p in participants if p.current_status == ParticipantProfile.Status.ACTIVE)

        progress_rows = []
        attention_list = []
        for p in participants:
            pct = _participant_progress(p)
            row = {
                "id": str(p.id),
                "name": p.linked_user.get_full_name() or p.linked_user.email,
                "progress": pct,
                "status": p.current_status,
            }
            progress_rows.append(row)
            if pct < ATTENTION_THRESHOLD:
                attention_list.append(row)

        goals_total = goal_qs.count()
        goals_completed = goal_qs.filter(status=Goal.Status.COMPLETED).count()
        goals_in_progress = goal_qs.filter(status=Goal.Status.IN_PROGRESS).count()
        goals_delayed = goal_qs.filter(status=Goal.Status.DELAYED).count()
        goals_not_started = goal_qs.filter(status=Goal.Status.NOT_STARTED).count()

        achievement_categories = [
            {"name": dict(Achievement.Category.choices).get(row["category"], row["category"]), "value": row["count"]}
            for row in achievement_qs.values("category").annotate(count=Count("id")).order_by("-count")
        ]

        return {
            "role": "admin",
            "year": year,
            "available_years": list(available_years),
            "totals": {
                "participants": total,
                "active": active,
                "attention": len(attention_list),
                "goals": goals_total,
                "goals_completed": goals_completed,
                "achievements": achievement_qs.count(),
                "progress_updates": update_qs.count(),
                "mentor_notes": note_qs.count(),
            },
            "goal_status": [
                {"name": "Completed", "value": goals_completed},
                {"name": "In Progress", "value": goals_in_progress},
                {"name": "Not Started", "value": goals_not_started},
                {"name": "Delayed", "value": goals_delayed},
            ],
            "achievement_categories": achievement_categories,
            "participant_progress": sorted(progress_rows, key=lambda r: r["progress"], reverse=True),
            "attention_list": sorted(attention_list, key=lambda r: r["progress"]),
        }

    def _participant_payload(self, user):
        profile = (
            ParticipantProfile.objects.select_related("linked_user")
            .filter(linked_user=user)
            .first()
        )
        if not profile:
            return {"role": "participant", "profile_id": None}

        goals = list(profile.goals.all())
        goals_total = len(goals)
        goals_completed = sum(1 for g in goals if g.status == Goal.Status.COMPLETED)
        progress = _participant_progress(profile)

        milestones = [
            {
                "id": str(m.id),
                "title": m.milestone_title,
                "status": m.status,
                "target_date": m.target_date,
            }
            for m in profile.milestones.all()
        ]

        return {
            "role": "participant",
            "profile_id": str(profile.id),
            "project_title": profile.project_title,
            "goal_progress": progress,
            "goals_total": goals_total,
            "goals_completed": goals_completed,
            "achievements": profile.achievements.count(),
            "milestones": milestones,
        }
