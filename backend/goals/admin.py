from __future__ import annotations

from django.contrib import admin

from .models import Goal


@admin.register(Goal)
class GoalAdmin(admin.ModelAdmin):
    list_display = ("title", "participant", "priority", "status", "target_date", "progress_percentage")
    search_fields = ("title", "participant__linked_user__first_name", "participant__linked_user__last_name")
    list_filter = ("priority", "status")
