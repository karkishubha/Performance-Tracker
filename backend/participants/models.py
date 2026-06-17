from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models

from core.models import TimeStampedUUIDModel


class ParticipantProfile(TimeStampedUUIDModel):
    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        COMPLETED = "completed", "Completed"
        PAUSED = "paused", "Paused"
        WITHDRAWN = "withdrawn", "Withdrawn"

    participant_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    linked_user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="participant_profile")
    # Plaintext login password retained so the admin can view/share a participant's
    # credentials from their profile. Visible to admin/mentor only (gated in the serializer).
    login_password = models.CharField(max_length=128, blank=True, default="")
    
    # Personal Information
    age = models.PositiveSmallIntegerField(null=True, blank=True)
    address = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=10, blank=True)
    short_intro = models.TextField(blank=True)
    profile_photo = models.ImageField(upload_to="participants/photos/", blank=True, null=True)
    
    # Project Information
    project_title = models.CharField(max_length=255)
    project_title_label = models.CharField(max_length=255, blank=True)  # e.g. "Queer Youth in Policy Making"
    thematic_area = models.CharField(max_length=120)
    organization_name = models.CharField(max_length=255)
    district = models.CharField(max_length=120)
    municipality = models.CharField(max_length=120)
    project_description = models.TextField(blank=True)
    overall_goal = models.TextField(blank=True)
    # Program cohort year (e.g. 2026). Used to categorise participants year-wise.
    program_year = models.PositiveIntegerField(default=2026, db_index=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    current_status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    # ── Goal Setting: Idea Development ──
    idea_development_current_status = models.TextField(blank=True)
    idea_development_current_date = models.DateField(null=True, blank=True)
    idea_development_milestone_1 = models.TextField(blank=True)
    idea_development_milestone_1_date = models.DateField(null=True, blank=True)
    idea_development_milestone_2 = models.TextField(blank=True)
    idea_development_milestone_2_date = models.DateField(null=True, blank=True)
    idea_development_milestone_3 = models.TextField(blank=True)
    idea_development_milestone_3_date = models.DateField(null=True, blank=True)
    idea_development_milestone_4 = models.TextField(blank=True)
    idea_development_milestone_4_date = models.DateField(null=True, blank=True)
    idea_development_goal = models.TextField(blank=True)

    # ── Goal Setting: Networking ──
    networking_current_status = models.TextField(blank=True)
    networking_current_date = models.DateField(null=True, blank=True)
    networking_milestone_1 = models.TextField(blank=True)
    networking_milestone_1_date = models.DateField(null=True, blank=True)
    networking_milestone_2 = models.TextField(blank=True)
    networking_milestone_2_date = models.DateField(null=True, blank=True)
    networking_milestone_3 = models.TextField(blank=True)
    networking_milestone_3_date = models.DateField(null=True, blank=True)
    networking_milestone_4 = models.TextField(blank=True)
    networking_milestone_4_date = models.DateField(null=True, blank=True)
    networking_goal = models.TextField(blank=True)

    # ── Goal Setting: Program Development ──
    program_development_current_status = models.TextField(blank=True)
    program_development_current_date = models.DateField(null=True, blank=True)
    program_development_milestone_1 = models.TextField(blank=True)
    program_development_milestone_1_date = models.DateField(null=True, blank=True)
    program_development_milestone_2 = models.TextField(blank=True)
    program_development_milestone_2_date = models.DateField(null=True, blank=True)
    program_development_milestone_3 = models.TextField(blank=True)
    program_development_milestone_3_date = models.DateField(null=True, blank=True)
    program_development_milestone_4 = models.TextField(blank=True)
    program_development_milestone_4_date = models.DateField(null=True, blank=True)
    program_development_goal = models.TextField(blank=True)

    # ── Goal Setting: Funding ──
    funding_current_status = models.TextField(blank=True)
    funding_current_date = models.DateField(null=True, blank=True)
    funding_milestone_1 = models.TextField(blank=True)
    funding_milestone_1_date = models.DateField(null=True, blank=True)
    funding_milestone_2 = models.TextField(blank=True)
    funding_milestone_2_date = models.DateField(null=True, blank=True)
    funding_milestone_3 = models.TextField(blank=True)
    funding_milestone_3_date = models.DateField(null=True, blank=True)
    funding_milestone_4 = models.TextField(blank=True)
    funding_milestone_4_date = models.DateField(null=True, blank=True)
    funding_goal = models.TextField(blank=True)

    # ── Resource Mapping: Knowledge ──
    knowledge_strength = models.TextField(blank=True)
    knowledge_improvement = models.TextField(blank=True)

    # ── Resource Mapping: Resource ──
    resource_strength = models.TextField(blank=True)
    resource_improvement = models.TextField(blank=True)

    # ── Resource Mapping: Operations ──
    operations_strength = models.TextField(blank=True)
    operations_improvement = models.TextField(blank=True)

    # ── Resource Mapping: People/Network ──
    people_network_strength = models.TextField(blank=True)
    people_network_improvement = models.TextField(blank=True)

    # ── Resource Mapping: Skills ──
    skills_strength = models.TextField(blank=True)
    skills_improvement = models.TextField(blank=True)

    # ── Resource Mapping: Commitments ──
    commitments_strength = models.TextField(blank=True)
    commitments_improvement = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.linked_user.get_full_name()} - {self.project_title}"


class ProgressTrackingForm(TimeStampedUUIDModel):
    participant = models.ForeignKey(ParticipantProfile, on_delete=models.CASCADE, related_name="progress_forms")
    form_title = models.CharField(max_length=255, default="Progress Tracking Form")
    
    # Goal Setting Section
    goal_setting_title = models.CharField(max_length=255, default="Goal Setting")
    goal_setting_content = models.TextField(blank=True)
    
    # Resource Mapping Section
    resource_mapping_title = models.CharField(max_length=255, default="Resource Mapping")
    resource_mapping_content = models.TextField(blank=True)
    
    submission_date = models.DateField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.participant.linked_user.get_full_name()} - {self.form_title}"
