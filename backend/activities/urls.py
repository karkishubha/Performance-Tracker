from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import ActivityViewSet

router = DefaultRouter()
router.register(r"", ActivityViewSet, basename="activities")

urlpatterns = router.urls
