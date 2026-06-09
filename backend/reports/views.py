from __future__ import annotations

from django.http import HttpResponse
from rest_framework import permissions, views
from rest_framework.response import Response

from achievements.models import Achievement
from goals.models import Goal
from participants.models import ParticipantProfile
from mentoring.models import MentorNote, ProgressUpdate

from .services import build_participant_report_pdf, build_program_report_xlsx


class ParticipantReportView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, participant_id):
        participant = ParticipantProfile.objects.select_related("linked_user").get(pk=participant_id)
        goals = participant.goals.all()
        updates = ProgressUpdate.objects.filter(participant=participant)
        notes = MentorNote.objects.filter(participant=participant)
        achievements = Achievement.objects.filter(participant=participant)
        lines = [
            f"Participant: {participant.linked_user.get_full_name()}",
            f"Project: {participant.project_title}",
            f"Goals: {goals.count()}",
            f"Progress updates: {updates.count()}",
            f"Mentor notes: {notes.count()}",
            f"Achievements: {achievements.count()}",
        ]
        if request.query_params.get("format") == "pdf":
            pdf_bytes = build_participant_report_pdf("Participant Report", lines)
            response = HttpResponse(pdf_bytes, content_type="application/pdf")
            response["Content-Disposition"] = 'attachment; filename="participant-report.pdf"'
            return response
        return Response({"participant": participant.project_title, "summary": lines})


class ProgramReportView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        participants = ParticipantProfile.objects.count()
        active_participants = ParticipantProfile.objects.filter(current_status=ParticipantProfile.Status.ACTIVE).count()
        goals = Goal.objects.count()
        achievements = Achievement.objects.count()
        rows = [
            ("Total Participants", str(participants)),
            ("Active Participants", str(active_participants)),
            ("Total Goals", str(goals)),
            ("Total Achievements", str(achievements)),
        ]
        if request.query_params.get("format") == "xlsx":
            xlsx_bytes = build_program_report_xlsx(rows)
            response = HttpResponse(
                xlsx_bytes,
                content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
            response["Content-Disposition"] = 'attachment; filename="program-report.xlsx"'
            return response
        return Response({"metrics": rows})
