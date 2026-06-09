from __future__ import annotations

from rest_framework.routers import DefaultRouter

from .views import MentorAssignmentViewSet, MentorNoteViewSet, ProgressUpdateViewSet

router = DefaultRouter()
router.register(r"assignments", MentorAssignmentViewSet, basename="mentor-assignments")
router.register(r"progress", ProgressUpdateViewSet, basename="progress-updates")
router.register(r"notes", MentorNoteViewSet, basename="mentor-notes")

urlpatterns = router.urls
