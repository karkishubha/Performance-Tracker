from __future__ import annotations

from django.urls import path

from .views import ParticipantReportView, ProgramReportView

urlpatterns = [
    path("participant/<uuid:participant_id>/", ParticipantReportView.as_view(), name="participant-report"),
    path("program/", ProgramReportView.as_view(), name="program-report"),
]
