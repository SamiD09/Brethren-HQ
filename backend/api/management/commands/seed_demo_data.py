"""
Management command to seed demo data.

Creates 5 test users with profiles and 2-4 projects each.
Idempotent: safe to run multiple times.
"""
import os
import random
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.contrib.sites.models import Site
from api.models import Profile, Project

TEST_USERS = [
    {
        "username": "test1",
        "email": "test1@example.com",
        "first_name": "Sarah",
        "last_name": "Mensah",
        "display_name": "Sarah Mensah",
        "role": "Full Stack Developer",
        "skills": "React, Django, TypeScript, Tailwind, PostgreSQL",
        "bio": "Building full-stack web applications with modern tooling. Passionate about clean architecture and developer experience.",
    },
    {
        "username": "test2",
        "email": "test2@example.com",
        "first_name": "David",
        "last_name": "Owusu",
        "display_name": "David Owusu",
        "role": "UI/UX Designer",
        "skills": "Figma, Adobe XD, Prototyping, Design Systems, User Research",
        "bio": "Designing intuitive interfaces that delight users. Every pixel has a purpose.",
    },
    {
        "username": "test3",
        "email": "test3@example.com",
        "first_name": "Esther",
        "last_name": "Agyeman",
        "display_name": "Esther Agyeman",
        "role": "Mobile Developer",
        "skills": "Flutter, Kotlin, Swift, Firebase, REST APIs",
        "bio": "Crafting beautiful and performant mobile experiences for iOS and Android.",
    },
    {
        "username": "test4",
        "email": "test4@example.com",
        "first_name": "Kwame",
        "last_name": "Boateng",
        "display_name": "Kwame Boateng",
        "role": "DevOps Engineer",
        "skills": "AWS, Docker, Kubernetes, Terraform, CI/CD",
        "bio": "Automating infrastructure and keeping deployments smooth. Cloud-native by day, open-source by night.",
    },
    {
        "username": "test5",
        "email": "test5@example.com",
        "first_name": "Grace",
        "last_name": "Asante",
        "display_name": "Grace Asante",
        "role": "Data Analyst",
        "skills": "Python, SQL, Tableau, Pandas, Machine Learning",
        "bio": "Turning raw data into actionable insights. Data-driven decision making is my superpower.",
    },
]

GITHUB_REPOS = [
    {"name": "member-directory", "full_name": "{user}/member-directory", "desc": "Church member directory with search and filtering"},
    {"name": "sermon-archive", "full_name": "{user}/sermon-archive", "desc": "Searchable sermon archive with audio streaming"},
    {"name": "event-manager", "full_name": "{user}/event-manager", "desc": "Event scheduling and RSVP management system"},
    {"name": "prayer-requests", "full_name": "{user}/prayer-requests", "desc": "Community prayer request board with notifications"},
    {"name": "donation-tracker", "full_name": "{user}/donation-tracker", "desc": "Track donations and generate contribution reports"},
    {"name": "volunteer-hub", "full_name": "{user}/volunteer-hub", "desc": "Volunteer scheduling and coordination platform"},
    {"name": "bible-notes", "full_name": "{user}/bible-notes", "desc": "Bible study notes with verse lookup and tagging"},
    {"name": "music-library", "full_name": "{user}/music-library", "desc": "Hymn and worship song library with chord charts"},
]

FIGMA_FILES = [
    {"title": "Church App Dashboard", "url": "https://figma.com/file/demo/Church-App-Dashboard"},
    {"title": "Mobile Worship App", "url": "https://figma.com/file/demo/Mobile-Worship-App"},
    {"title": "Youth Ministry Portal", "url": "https://figma.com/file/demo/Youth-Ministry-Portal"},
    {"title": "Event Landing Page", "url": "https://figma.com/file/demo/Event-Landing-Page"},
    {"title": "Admin Panel Redesign", "url": "https://figma.com/file/demo/Admin-Panel-Redesign"},
    {"title": "Small Group Finder UI", "url": "https://figma.com/file/demo/Small-Group-Finder-UI"},
]

MANUAL_PROJECTS = [
    {"title": "Community Forum", "type": "web", "desc": "Discussion forum for church community groups"},
    {"title": "Bible Reading Tracker", "type": "mobile", "desc": "Track daily Bible reading plans and progress"},
    {"title": "Attendance API", "type": "api", "desc": "REST API for tracking event attendance"},
    {"title": "CLI Prayer Reminder", "type": "cli", "desc": "Terminal-based prayer time reminder tool"},
    {"title": "Brand Identity Kit", "type": "design", "desc": "Logo, color palette, and typography guidelines"},
    {"title": "Developer Onboarding Guide", "type": "docs", "desc": "Step-by-step guide for new contributors"},
    {"title": "Ministry Directory", "type": "web", "desc": "Directory of church ministries with contact info"},
    {"title": "Offline Bible Reader", "type": "mobile", "desc": "Mobile app for offline Bible reading"},
    {"title": "Notification Service", "type": "api", "desc": "Push notification microservice for events"},
    {"title": "Schema Migration Tool", "type": "cli", "desc": "CLI tool for managing database schema changes"},
    {"title": "Sermon Slide Templates", "type": "design", "desc": "Presentation templates for sermon slides"},
    {"title": "API Reference Docs", "type": "docs", "desc": "Comprehensive API documentation with examples"},
]

DEMO_URLS = [
    "https://www.google.com",
    "https://www.youtube.com",
    "https://www.github.com",
    "https://www.wikipedia.org",
    "https://www.stackoverflow.com",
    "https://www.figma.com",
]

SOURCE_WEIGHTS = [
    ("github", 35),
    ("figma", 25),
    ("manual", 40),
]


def pick_source():
    r = random.randint(1, 100)
    cum = 0
    for src, weight in SOURCE_WEIGHTS:
        cum += weight
        if r <= cum:
            return src
    return "manual"


def make_project(owner):
    source = pick_source()

    if source == "github":
        repo = random.choice(GITHUB_REPOS)
        title = repo["name"].replace("-", " ").title()
        return Project(
            owner=owner,
            source="github",
            project_type="github",
            title=title,
            repo_name=repo["name"],
            repo_url=f"https://github.com/{repo['full_name'].format(user=owner.username)}",
            description=repo["desc"],
            demo_url=random.choice(DEMO_URLS),
            is_public=random.choice([True, True, True, False]),
        )

    if source == "figma":
        file = random.choice(FIGMA_FILES)
        return Project(
            owner=owner,
            source="figma",
            project_type="figma",
            title=file["title"],
            repo_url=file["url"],
            description=f"Figma design: {file['title']}",
            demo_url=random.choice(DEMO_URLS),
            is_public=random.choice([True, True, True, False]),
        )

    proj = random.choice(MANUAL_PROJECTS)
    slug = proj["title"].lower().replace(" ", "-")
    return Project(
        owner=owner,
        source="manual",
        project_type=proj["type"],
        title=proj["title"],
        description=proj["desc"],
        repo_url=f"https://github.com/{owner.username}/{slug}",
        demo_url=random.choice(DEMO_URLS),
        is_public=random.choice([True, True, True, False]),
    )


class Command(BaseCommand):
    help = "Seed demo data: 5 test users with profiles and projects"

    def handle(self, *args, **options):
        from django.conf import settings
        if not settings.DEBUG:
            self.stderr.write("ERROR: Refusing to seed demo data in production. Set DEBUG=True to override.")
            return

        site = Site.objects.get_current()
        site.domain = os.environ.get("SITE_DOMAIN", "brethrenhq.xyz")
        site.name = "Brethren HQ"
        site.save()

        users_created = 0
        profiles_created = 0
        projects_created = 0

        for data in TEST_USERS:
            user, created = User.objects.get_or_create(
                username=data["username"],
                defaults={
                    "email": data["email"],
                    "first_name": data["first_name"],
                    "last_name": data["last_name"],
                },
            )
            if created:
                user.set_password("TestPassword123!")
                user.save()
                users_created += 1
                self.stdout.write(f"  Created user {data['username']}")
            else:
                self.stdout.write(f"  Skipped user {data['username']} (already exists)")

            profile, profile_created = Profile.objects.get_or_create(
                user=user,
                defaults={
                    "display_name": data["display_name"],
                    "role": data["role"],
                    "skills": data["skills"],
                    "bio": data["bio"],
                    "is_public": True,
                    "show_projects": True,
                },
            )
            if profile_created:
                profiles_created += 1
                self.stdout.write(f"  Created profile for {data['username']}")

            existing_count = Project.objects.filter(owner=user).count()
            target = random.randint(2, 4)
            to_create = max(0, target - existing_count)

            for _ in range(to_create):
                p = make_project(user)
                p.save()
                projects_created += 1
                self.stdout.write(f"    Created project {p.title} ({p.source})")

        self.stdout.write("")
        self.stdout.write(self.style.SUCCESS("Seed complete"))
        self.stdout.write(f"  Users created:     {users_created}")
        self.stdout.write(f"  Profiles created:  {profiles_created}")
        self.stdout.write(f"  Projects created:  {projects_created}")
        total = Project.objects.count()
        self.stdout.write(f"  Total projects:    {total}")
