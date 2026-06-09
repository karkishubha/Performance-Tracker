from __future__ import annotations

from django.contrib import admin

from .models import Achievement


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ("title", "participant", "category", "achievement_date")
    list_filter = ("category",)
    search_fields = ("title", "participant__linked_user__first_name", "participant__linked_user__last_name")
