from __future__ import annotations

from django.conf import settings
from django.db import models

from core.models import TimeStampedUUIDModel


class KpiCategory(TimeStampedUUIDModel):
    name = models.CharField(max_length=200, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class KpiDefinition(TimeStampedUUIDModel):
    category = models.ForeignKey(KpiCategory, on_delete=models.CASCADE, related_name="definitions")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    target_value = models.DecimalField(max_digits=12, decimal_places=2)
    measurement_unit = models.CharField(max_length=80)

    class Meta:
        ordering = ["title"]

    def __str__(self) -> str:
        return self.title


class KpiTracking(TimeStampedUUIDModel):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="kpi_tracking")
    kpi = models.ForeignKey(KpiDefinition, on_delete=models.CASCADE, related_name="tracking_entries")
    reporting_period = models.CharField(max_length=80)
    target_value = models.DecimalField(max_digits=12, decimal_places=2)
    actual_value = models.DecimalField(max_digits=12, decimal_places=2)
    progress_percentage = models.DecimalField(max_digits=6, decimal_places=2, default=0)

    class Meta:
        ordering = ["-created_at"]
        unique_together = ("owner", "kpi", "reporting_period")

    def __str__(self) -> str:
        return f"{self.owner} - {self.kpi} - {self.reporting_period}"
