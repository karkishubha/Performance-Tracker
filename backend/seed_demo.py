"""Seed ~8 demo Accountapreneur participants with goals, activities,
achievements, milestones, progress updates, and mentor notes.

Idempotent: participants are keyed by email; sub-records are only created the
first time a participant profile is created. Safe to re-run.

Run:  python seed_demo.py
"""
import os
from datetime import date, timedelta

import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from accounts.models import User
from participants.models import ParticipantProfile
from goals.models import Goal
from activities.models import Activity
from achievements.models import Achievement
from milestones.models import Milestone
from mentoring.models import MentorNote, ProgressUpdate

START = date(2025, 6, 1)

# Admin acts as the mentor (per program setup: mentor == admin).
admin, _ = User.objects.get_or_create(
    email="accountabliltylabnepal@org",
    defaults={"first_name": "Accountability Lab", "last_name": "Nepal", "role": "admin",
              "is_staff": True, "is_superuser": True},
)
admin.set_password("Aln@2026")
admin.save()

# (first, last, project_title, label, thematic, org, district, muni, goal_specs)
# goal_specs: list of (title, status, progress, [activity (title, status)])
PARTICIPANTS = [
    ("Asha", "Karki", "Civic Tech for Local Governance", "Open Data for Wards",
     "Civic Engagement", "CivicNepal", "Kathmandu", "Kathmandu MC", "active", [
        ("Build ward-level open data portal", "in_progress", 65, [
            ("Map data sources", "completed"), ("Design schema", "completed"),
            ("Build prototype", "ongoing"), ("Pilot with 2 wards", "pending")]),
        ("Run citizen feedback campaign", "not_started", 0, [
            ("Draft survey", "pending"), ("Recruit volunteers", "pending")]),
     ], "award"),
    ("Ramesh", "Magar", "Youth Climate Action Network", "Climate Resilience",
     "Climate", "GreenFuture", "Pokhara", "Pokhara MC", "active", [
        ("Establish 5 youth climate clubs", "completed", 100, [
            ("Identify schools", "completed"), ("Train facilitators", "completed"),
            ("Launch clubs", "completed")]),
        ("Organize tree plantation drive", "in_progress", 50, [
            ("Secure saplings", "completed"), ("Mobilize community", "ongoing")]),
     ], "community_impact"),
    ("Pranita", "Shrestha", "Queer Youth in Policy Making", "Inclusive Democracy",
     "Democracy", "EqualVoice", "Lalitpur", "Lalitpur MC", "active", [
        ("Draft policy brief on inclusion", "in_progress", 40, [
            ("Literature review", "completed"), ("Stakeholder interviews", "ongoing"),
            ("Write brief", "pending")]),
     ], "recognition"),
    ("Bikash", "Rai", "Smallholder Agri Marketplace", "Farm-to-Market",
     "Agriculture", "KrishiLink", "Dharan", "Dharan MC", "active", [
        ("Onboard 50 farmers", "delayed", 25, [
            ("Field outreach", "ongoing"), ("Build farmer profiles", "pending")]),
        ("Pilot logistics partnership", "not_started", 0, [
            ("Identify partners", "pending")]),
     ], "partnership"),
    ("Sunita", "Tamang", "Digital Literacy for Women", "Women in Tech",
     "Education", "DigitalDidi", "Bhaktapur", "Bhaktapur MC", "active", [
        ("Deliver 10 training cohorts", "in_progress", 70, [
            ("Develop curriculum", "completed"), ("Train trainers", "completed"),
            ("Run cohorts 1-7", "ongoing"), ("Run cohorts 8-10", "pending")]),
     ], "training"),
    ("Niraj", "Gurung", "Anti-Corruption Watchdog App", "Transparency Tools",
     "Accountability", "OpenGov", "Butwal", "Butwal MC", "active", [
        ("Launch complaint-tracking app", "in_progress", 55, [
            ("Define MVP", "completed"), ("Develop backend", "ongoing"),
            ("Beta test", "pending")]),
        ("Sign MoU with municipality", "completed", 100, [
            ("Initial meeting", "completed"), ("Finalize MoU", "completed")]),
     ], "media_coverage"),
    ("Sangita", "Thapa", "Mental Health Peer Support", "Youth Wellbeing",
     "Health", "MannKura", "Biratnagar", "Biratnagar MC", "active", [
        ("Train 20 peer counsellors", "in_progress", 30, [
            ("Design training", "completed"), ("Recruit counsellors", "ongoing")]),
     ], "funding"),
    ("Dipesh", "Adhikari", "Community Radio for Democracy", "Voices Unheard",
     "Democracy", "RadioSamaj", "Nepalgunj", "Nepalgunj MC", "paused", [
        ("Produce 12 civic episodes", "delayed", 15, [
            ("Plan episode topics", "completed"), ("Record episodes 1-2", "pending")]),
     ], "program_output"),
]

created_count = 0
for i, (first, last, title, label, theme, org, district, muni, status, goals, ach_cat) in enumerate(PARTICIPANTS, start=1):
    email = f"{first.lower()}.{last.lower()}@test.com"
    user, user_created = User.objects.get_or_create(
        email=email,
        defaults={"first_name": first, "last_name": last, "role": "participant"},
    )
    if user_created:
        user.set_password("Participant@123456")
        user.save()

    profile, profile_created = ParticipantProfile.objects.get_or_create(
        linked_user=user,
        defaults={
            "project_title": title,
            "project_title_label": label,
            "thematic_area": theme,
            "organization_name": org,
            "district": district,
            "municipality": muni,
            "current_status": status,
            "login_password": "Participant@123456",
            "start_date": START,
            "age": 22 + i,
            "phone": f"98{10000000 + i * 11111}",
            "short_intro": f"{first} is an Accountapreneur working on {title.lower()}.",
            "overall_goal": f"Advance {title.lower()} during the incubator period.",
            "idea_development_goal": "A validated, community-tested concept.",
            "networking_goal": "Three active institutional partnerships.",
            "program_development_goal": "A piloted, repeatable program model.",
            "funding_goal": "Secured seed funding for next phase.",
            "knowledge_strength": "Strong subject-matter expertise.",
            "knowledge_improvement": "Monitoring & evaluation frameworks.",
            "people_network_strength": "Wide community network.",
            "people_network_improvement": "Government-level connections.",
        },
    )

    if not profile_created:
        continue  # already seeded; don't duplicate sub-records

    created_count += 1

    for g_idx, (g_title, g_status, g_prog, activities, *_rest) in enumerate(goals):
        goal = Goal.objects.create(
            participant=profile,
            title=g_title,
            description=f"{g_title} for {first}'s project.",
            target_date=START + timedelta(days=90 + g_idx * 60),
            priority="high" if g_idx == 0 else "medium",
            status=g_status,
            progress_percentage=g_prog,
            created_by=admin,
        )
        for a_title, a_status in activities:
            Activity.objects.create(
                goal=goal,
                title=a_title,
                description="",
                due_date=START + timedelta(days=45 + g_idx * 30),
                status=a_status,
                completion_percentage=100 if a_status == "completed" else (50 if a_status == "ongoing" else 0),
            )

    Achievement.objects.create(
        participant=profile,
        title=f"{first} recognised for early progress",
        description="Notable accomplishment recorded by the mentoring team.",
        category=ach_cat,
        achievement_date=START + timedelta(days=60 + i),
    )

    Milestone.objects.create(
        participant=profile,
        milestone_title="Concept note approved",
        description="Initial concept reviewed and approved by mentor.",
        target_date=START + timedelta(days=30),
        achieved_date=START + timedelta(days=28),
        status="achieved",
    )
    Milestone.objects.create(
        participant=profile,
        milestone_title="Mid-term review",
        description="Progress review against the original plan.",
        target_date=START + timedelta(days=120),
        status="pending",
    )

    ProgressUpdate.objects.create(
        participant=profile,
        mentor=admin,
        summary=f"Checked in with {first}; making steady progress on {goals[0][0].lower()}.",
        challenges="Time management alongside other commitments.",
        lessons_learned="Breaking goals into smaller activities helps momentum.",
        next_steps="Complete the next pending activity before the mid-term review.",
    )
    MentorNote.objects.create(
        participant=profile,
        mentor=admin,
        note=f"{first} is responsive and engaged. Follow up on funding strategy next session.",
    )

print(f"Seed complete. Created {created_count} new participant profile(s).")
print(f"Total participants now: {ParticipantProfile.objects.count()}")
print("Participant logins use password: Participant@123456")
