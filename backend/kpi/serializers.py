from __future__ import annotations

from rest_framework import serializers

from .models import KpiCategory, KpiDefinition, KpiTracking


class KpiCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = KpiCategory
        fields = "__all__"


class KpiDefinitionSerializer(serializers.ModelSerializer):
    class Meta:
        model = KpiDefinition
        fields = "__all__"


class KpiTrackingSerializer(serializers.ModelSerializer):
    class Meta:
        model = KpiTracking
        fields = "__all__"
