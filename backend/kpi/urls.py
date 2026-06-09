from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import KpiCategoryViewSet, KpiDefinitionViewSet, KpiTrackingViewSet

router = DefaultRouter()
router.register(r"categories", KpiCategoryViewSet, basename="kpi-categories")
router.register(r"definitions", KpiDefinitionViewSet, basename="kpi-definitions")
router.register(r"tracking", KpiTrackingViewSet, basename="kpi-tracking")

urlpatterns = router.urls
