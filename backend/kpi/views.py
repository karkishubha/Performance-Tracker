from __future__ import annotations

from rest_framework import permissions

from core.permissions import IsAdminRole
from core.viewsets import AuditedModelViewSet

from .models import KpiCategory, KpiDefinition, KpiTracking
from .serializers import KpiCategorySerializer, KpiDefinitionSerializer, KpiTrackingSerializer


class KpiCategoryViewSet(AuditedModelViewSet):
    serializer_class = KpiCategorySerializer
    queryset = KpiCategory.objects.all()
    permission_classes = [IsAdminRole]
    audit_entity_type = "kpi_category"


class KpiDefinitionViewSet(AuditedModelViewSet):
    serializer_class = KpiDefinitionSerializer
    queryset = KpiDefinition.objects.select_related("category").all()
    permission_classes = [IsAdminRole]
    audit_entity_type = "kpi_definition"


class KpiTrackingViewSet(AuditedModelViewSet):
    serializer_class = KpiTrackingSerializer
    queryset = KpiTracking.objects.select_related("owner", "kpi", "kpi__category").all()
    permission_classes = [IsAdminRole]
    audit_entity_type = "kpi_tracking"
