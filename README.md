# Cadence

**Workstream momentum tracker for reliability & maintenance teams.** A project tracker
built on one principle: it tracks *momentum*, not *activity*. Each workstream carries one
accountable owner, one of four hard status states, a next milestone, risks, the decision
it's waiting on, and its last meaningful update. The dashboard surfaces portfolio health in
a single bar and pulls everything **blocked or awaiting a decision** into one triage queue —
because those are what actually move work.

Built by **Kaltum**.

---

## Architecture

| Layer | Stack |
| --- | --- |
| Frontend | Next.js 14 (App Router) · TypeScript · React 18 · plain CSS design system |
| Backend | FastAPI · SQLAlchemy 2.0 · Pydantic v2 · JWT auth (PyJWT) · Argon2 hashing |
| Database | PostgreSQL 16 (SQLAlchemy + psycopg v3) |
| Migrations | Alembic |
| Deploy | Backend → Render (Docker) · Frontend → Vercel · DNS → Cloudflare |

```
cadence/
├── backend/                 FastAPI service
│   ├── app/
│   │   ├── core/            settings + security (JWT, password hashing)
│   │   ├── db/              engine, session, declarative base
│   │   ├── models/          User, Workstream (Status enum)
│   │   ├── schemas/         Pydantic request/response models
│   │   ├── crud/            data-access layer
│   │   ├── api/             routes (auth, workstreams) + dependencies
│   │   └── main.py          app factory, CORS, router wiring
│   ├── migrations/          Alembic
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                Next.js app
│   ├── app/                 layout, /login, /board, redirect entry
│   ├── components/          MomentumBar, TriageQueue, FilterRail, Card, Editor
│   └── lib/                 api client, auth context, types, status helpers
├── docker-compose.yml       local Postgres + API
└── render.yaml              Render blueprint (API + managed Postgres)
```

## API

Base prefix `/api/v1`. Interactive docs at `/docs` when the server runs.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | – | Create account; seeds a sample board |
| `POST` | `/auth/login` | – | OAuth2 password form → JWT access token |
| `GET`  | `/auth/me` | Bearer | Current user |
| `GET`  | `/workstreams` | Bearer | List the caller's workstreams |
| `POST` | `/workstreams` | Bearer | Create |
| `PUT`  | `/workstreams/{id}` | Bearer | Update (partial) |
| `DELETE` | `/workstreams/{id}` | Bearer | Delete |
| `GET`  | `/health` | – | Liveness probe |

Workstreams are scoped per user; one account cannot read or modify another's records.

---

## Run locally

### Option A — Docker (database + API)

```bash
docker compose up --build         # API on http://localhost:8000, Postgres on 5432
```

Then start the frontend:

```bash
cd frontend
cp .env.example .env.local         # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev                        # http://localhost:3000
```

### Option B — API without Docker

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # set SECRET_KEY + a reachable DATABASE_URL
uvicorn app.main:app --reload
```

Generate a secret key:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## Database migrations

Tables are auto-created on startup for convenience. For real schema management use Alembic:

```bash
cd backend
alembic revision --autogenerate -m "initial schema"   # generates migrations/versions/*.py
alembic upgrade head
```

---

## Deploy

### Backend → Render

1. Push this repo to GitHub.
2. In Render: **New → Blueprint**, point it at the repo. `render.yaml` provisions the
   `cadence-api` Docker web service and a managed `cadence-db` Postgres instance, wires
   `DATABASE_URL` automatically, and generates `SECRET_KEY`.
3. Set `BACKEND_CORS_ORIGINS` to your frontend origin (e.g. `https://cadence.kaltum.com`).

### Frontend → Vercel

1. Import the repo, set the project root to `frontend/`.
2. Environment variable: `NEXT_PUBLIC_API_URL = https://api.cadence.kaltum.com`
   (your Render API URL or its custom domain).
3. Deploy.

### DNS → Cloudflare (kaltum.com)

| Record | Name | Target |
| --- | --- | --- |
| CNAME | `cadence` | Vercel's `cname.vercel-dns.com` |
| CNAME | `api.cadence` | your Render service host |

Add the custom domains in the Vercel and Render dashboards so certificates issue. After DNS
propagates, the app is live at `https://cadence.kaltum.com`.

---

## Security notes

- Passwords hashed with Argon2; never stored or logged in plaintext.
- Stateless JWT bearer auth; tokens signed with `SECRET_KEY` (rotate per environment).
- CORS restricted to configured origins.
- Per-user data isolation enforced in the data-access layer.
- For production hardening, add rate limiting on `/auth/*`, refresh tokens, and HTTPS-only
  cookie storage if you move tokens off `localStorage`.

© Kaltum. Built as a reliability-engineering portfolio project.
