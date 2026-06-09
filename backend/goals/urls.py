from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import GoalViewSet

router = DefaultRouter()
router.register(r"", GoalViewSet, basename="goals")

urlpatterns = router.urls
