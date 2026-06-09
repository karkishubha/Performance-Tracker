from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import ParticipantProfileViewSet

router = DefaultRouter()
router.register(r"", ParticipantProfileViewSet, basename="participants")

urlpatterns = router.urls
