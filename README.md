# ALN Performance Tracking System

Production-ready monorepo scaffold for Accountability Lab Nepal's performance tracking, mentoring, reporting, and KPI platform.

## Structure

- `backend/` - Django 5+ REST API
- `frontend/` - React + Vite + MUI client

## Quick start

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Deployment targets

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL

## Deployment notes

- Backend deploys natively on Render with `pip install -r requirements.txt` and `gunicorn config.wsgi:application`.
- Frontend deploys on Vercel using Vite build output.
