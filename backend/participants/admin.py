from __future__ import annotations

from django.contrib import admin

from .models import ParticipantProfile


@admin.register(ParticipantProfile)
class ParticipantProfileAdmin(admin.ModelAdmin):
    list_display = ("participant_id", "linked_user", "project_title", "thematic_area", "current_status", "start_date")
    search_fields = ("linked_user__first_name", "linked_user__last_name", "project_title", "organization_name")
    list_filter = ("thematic_area", "current_status")
