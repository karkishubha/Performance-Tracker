from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import ParticipantProfileViewSet, ProgressTrackingFormViewSet

# NOTE: progress-forms must be registered BEFORE the empty-prefix participants
# viewset, otherwise the participant detail route (^(?P<pk>[^/.]+)/$) swallows
# the "progress-forms" path segment as if it were a participant id.
router = DefaultRouter()
router.register(r"progress-forms", ProgressTrackingFormViewSet, basename="progress-forms")
router.register(r"", ParticipantProfileViewSet, basename="participants")

urlpatterns = router.urls
