from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import AchievementViewSet

router = DefaultRouter()
router.register(r"", AchievementViewSet, basename="achievements")

urlpatterns = router.urls
