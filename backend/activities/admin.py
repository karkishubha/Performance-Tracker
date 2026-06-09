from __future__ import annotations

from django.contrib import admin

from .models import Activity


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ("title", "goal", "status", "due_date", "completion_percentage")
    search_fields = ("title", "goal__title")
    list_filter = ("status",)
