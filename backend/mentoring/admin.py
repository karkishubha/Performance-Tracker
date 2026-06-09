from __future__ import annotations

from django.contrib import admin

from .models import MentorAssignment, MentorNote, ProgressUpdate


@admin.register(MentorAssignment)
class MentorAssignmentAdmin(admin.ModelAdmin):
    list_display = ("mentor", "participant", "assigned_date")
    search_fields = ("mentor__first_name", "mentor__last_name", "participant__linked_user__first_name", "participant__linked_user__last_name")


@admin.register(ProgressUpdate)
class ProgressUpdateAdmin(admin.ModelAdmin):
    list_display = ("participant", "mentor", "update_date")
    search_fields = ("participant__linked_user__first_name", "summary")


@admin.register(MentorNote)
class MentorNoteAdmin(admin.ModelAdmin):
    list_display = ("participant", "mentor", "created_at")
    search_fields = ("note",)
