from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import ParticipantProfileViewSet, ProgressTrackingFormViewSet

router = DefaultRouter()
router.register(r"", ParticipantProfileViewSet, basename="participants")
router.register(r"progress-forms", ProgressTrackingFormViewSet, basename="progress-forms")

urlpatterns = router.urls
