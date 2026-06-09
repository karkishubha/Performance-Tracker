from __future__ import annotations

from django.contrib import admin

from .models import KpiCategory, KpiDefinition, KpiTracking


@admin.register(KpiCategory)
class KpiCategoryAdmin(admin.ModelAdmin):
    list_display = ("name",)


@admin.register(KpiDefinition)
class KpiDefinitionAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "target_value", "measurement_unit")


@admin.register(KpiTracking)
class KpiTrackingAdmin(admin.ModelAdmin):
    list_display = ("owner", "kpi", "reporting_period", "actual_value", "progress_percentage")
