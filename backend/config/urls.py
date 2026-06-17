from __future__ import annotations

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from core.views import DashboardView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/dashboard/", DashboardView.as_view(), name="dashboard"),
    path("api/auth/", include("accounts.urls")),
    path("api/participants/", include("participants.urls")),
    path("api/goals/", include("goals.urls")),
    path("api/activities/", include("activities.urls")),
    path("api/achievements/", include("achievements.urls")),
    path("api/mentoring/", include("mentoring.urls")),
    path("api/milestones/", include("milestones.urls")),
    path("api/reports/", include("reports.urls")),
    path("api/notifications/", include("notifications.urls")),
    path("api/audit-logs/", include("audit_logs.urls")),
    path("api/kpi/", include("kpi.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
