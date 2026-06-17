# Brethren HQ

A community platform for developers and designers to connect, share projects, and collaborate.

## Tech Stack

**Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router v7
**Backend:** Django 5.2.15, Django REST Framework, Django Allauth
**Database:** SQLite (dev) / Neon PostgreSQL (production)
**Auth:** JWT (SimpleJWT) + OAuth (GitHub, Google, Figma)

## Getting Started

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `localhost:5173`, backend on `localhost:8000`.

## Environment Variables

Copy `.env.example` to `.env` in the backend directory and fill in:

- `SECRET_KEY` — Django secret key
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` — GitHub OAuth
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth
- `FIGMA_CLIENT_ID` / `FIGMA_CLIENT_SECRET` — Figma OAuth
- `DATABASE_URL` — Neon PostgreSQL connection string (production)

## Deployment

- **Frontend:** Vercel at `brethrenhq.xyz`
- **Backend:** Vercel serverless (WSGI)
- **Database:** Neon PostgreSQL

## Project Structure

```
backend/
  core/          — Django project settings, URLs, WSGI
  api/           — REST API (profiles, projects, OAuth, Figma integration)
frontend/
  src/
    components/  — Reusable UI components
    pages/       — Route-level page components
    hooks/       — Custom React hooks
    utils/       — Utility functions
    services/    — API client (axios)
    context/     — React context (auth)
```
