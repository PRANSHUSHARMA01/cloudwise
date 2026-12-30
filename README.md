# 1. Project overview

- **Project name:** CloudWise
- **Name and roll number:** Pranshu Sharma · 2500320100845
- **Problem chosen:** Problem Statement 2 · CloudWise (service-model and cost advisor)
- **Summary (15 words or fewer):** Recommends a cloud service and deployment model, compares monthly costs, simulates elastic scaling.

# 2. System parameters

| Parameter | Value |
|---|---|
| Target utilisation | 70% per instance |
| Minimum instances | 1, every hour |
| Scale-up delay | 1 hour |

All parameters and every price of the ABES Cloud rate card live in one file: [`src/config/params.ts`](src/config/params.ts).

# 3. Technical architecture

![CloudWise architecture: the sizing bench](docs/architecture.png)

*The CloudWise sizing bench — an isometric working model of one deploy. Open [`docs/architecture.html`](docs/architecture.html) for the interactive version: click the bench (or press Enter) to run a request from the intake console through the API gate and advisor engine, across five service-model rollers to the cost dial, the estimate tray and the Neon vault. `docs/architecture.svg` is the static vector; `node scripts/architecture/build.mjs` regenerates all three.*

| Layer | Runs on | Service model | Why |
|---|---|---|---|
| Frontend (UI) | Vercel Hobby (Next.js pages, CDN) | PaaS | We ship code only; the platform handles servers, TLS and CDN. |
| Backend (API) | Vercel serverless functions (Next.js route handlers) | PaaS (serverless) | Scales per request and to zero when idle; no OS to manage. |
| Database | Neon Postgres (free) | PaaS (managed database) | Saved scenarios must survive restarts, so state lives outside the app. |
| Object storage | Not used | – | Not needed. |
| Code | GitHub (public) | SaaS | Hosts the repo and triggers deploys. |

Deployment model: **public cloud**. The app is **stateless**: nothing important lives in server memory or on disk. Secrets are environment variables only.

# 4. Proof of zero cost

| Service | Free plan used |
|---|---|
| Vercel | Hobby |
| Neon | Free (1 GB, scales to zero) |
| GitHub | Free, public repo |
| Hugging Face (optional bonus) | Free token, no card |

No card was entered anywhere and no paid or pay-as-you-go plan was started.

# 5. Scaling to 800 users

If all 800 students open the app at once: the pages are served from Vercel's CDN, and every API call runs in its own serverless function, so compute scales out automatically. **The database fails first.** Neon's free plan has a small connection limit and a cold start after 5 idle minutes, so a burst of saves could queue or time out (each function uses a pool of at most 3 connections). Reading `/api/estimate` never touches the database, so the core advisor keeps working. To handle more: use Neon's pooled connection string (PgBouncer), cache scenario pages, and rely on elasticity (more function instances) for the rest. In the simulator's own terms: 800 users is the "exam results day" curve, and it shows why elastic scaling beats a fixed server sized for the peak.

# 6. Setup and API

```bash
git clone <repo-url> && cd cloudwise
npm install
cp .env.example .env.local     # fill in the values
npm run dev                    # http://localhost:3000
npm test                       # engine and database tests
```

Variables (names only, see `.env.example`): `DATABASE_URL`, `ROLL_NO`, `HF_TOKEN` (optional), `HF_MODEL` (optional). The table is created automatically on first use.

### Running locally with a real database (no Postgres install)

The app uses the normal `pg` driver against whatever `DATABASE_URL` points at. For local development, `scripts/local-db.mjs` serves **PGlite** (Postgres compiled to WASM) over the Postgres wire protocol, so saves, scenario pages and the compare view work end-to-end without installing a database server.

```bash
# terminal 1 — Postgres wire server on 127.0.0.1:55432, data in .local/pglite-data
npm run db:local

# terminal 2 — Next.js on http://localhost:3000
npm run dev
```

`.env.local` for local development:

```bash
DATABASE_URL=postgres://postgres@127.0.0.1:55432/postgres
ROLL_NO=2500320100845
```

In production (Vercel + Neon, or Render + Neon) set `DATABASE_URL` to the Neon/Supabase pooled connection string and leave `db:local` out — the app code path is identical. `.env.local`, `.local/` and `.rea/` are git-ignored. `npx tsc --noEmit` type-checks and `npm run build` produces the production bundle.

### Backend and database deployment (Vercel + Neon)

The backend is the Next.js server itself: `/health`, `/api/estimate`, `/api/parse` and `/api/scenarios/*` are route handlers in `src/app`, deployed together with the frontend.

1. **Neon (database):** create a free project at neon.tech, copy the **pooled** connection string (`postgresql://...?sslmode=require`). The `scenarios` table is created automatically on first use.
2. **Vercel (backend + frontend):** import `https://github.com/PRANSHUSHARMA01/cloudwise`, then add environment variables `DATABASE_URL` (Neon pooled string), `ROLL_NO=2500320100845`, and optionally `HF_TOKEN` / `HF_MODEL`. Deploy — `VERCEL_GIT_COMMIT_SHA` is returned by `/health` automatically.
3. **Render alternative:** `render.yaml` in the repo root is a Blueprint (build `npm ci && npm run build`, start `npm run start`, health check `/health`). Create a Blueprint from the repo on Render and paste the Neon `DATABASE_URL` when prompted.

| Endpoint | What it does |
|---|---|
| `GET /health` | `{ "roll_no": "2500320100845", "problem": 2, "commit": "a1b2c3d", "name": "Pranshu Sharma", "problem_statement": "Problem Statement 2", "status": "ok" }` |
| `POST /api/estimate` | Workload JSON in, full cost breakdown JSON out |
| `POST /api/scenarios` | Save `{ name, workload }`, returns `{ id, url }` |
| `GET /api/scenarios` | List saved scenarios |
| `GET /api/scenarios/{id}` | One saved scenario |
| `POST /api/parse` | `{ text }` in plain English, returns form values (bonus) |

### `POST /api/estimate`

```bash
curl -X POST https://YOUR-APP.vercel.app/api/estimate -H "Content-Type: application/json" -d '{
  "users": 800,
  "curve": [8,5,4,4,5,12,30,90,180,240,260,220,160,190,230,210,150,90,70,80,60,40,20,12],
  "storageGb": 200,
  "dataOutGb": 150,
  "needsOsControl": false,
  "dataOnCampus": false,
  "sharedWithIncubator": false
}'
```

`curve` is 24 numbers (requests per second for hours 0 to 23). `sharedWithIncubator` is optional. An optional `"target": "small" | "medium" | "large" | "paas"` picks the size the elasticity simulator uses. Response fields: `recommendation`, `options[]` (compute, storage, transfer, total for on-demand IaaS, reserved IaaS, PaaS, SaaS, on-premise), `elasticity` (hourly rows, waste %, saving, breach hours), `breakEven`, `mixedPlan`, `hybridPlan`. Bad input returns `422` with a `details` list; invalid JSON returns `400`.

# 7. Evaluator access

- **Test login for evaluators:** not applicable — CloudWise has no accounts, sign-in or paywall. Every page (`/`, `/advisor`, `/scenarios`, `/compare`, `/how-we-decide`) and every API endpoint is public and works without logging in, so evaluators can test the full flow directly.
- **Backend base URL (after deploy):** `https://<deployed-host>/health` returns the JSON above; API calls go to `https://<deployed-host>/api/estimate`, `/api/scenarios`, `/api/parse`.

# 8. Important links

- Live demo: `<deployed URL>`
- Health: `<deployed URL>/health`
- GitHub: https://github.com/PRANSHUSHARMA01/cloudwise
- Demo video: `<unlisted YouTube or Drive link>`

# 9. Declaration

This is my own individual work, done in the 48 hours, and I can explain every part. AI tools used: `<name the tools and what for, e.g. "Claude, for planning and a first draft of the UI; I reviewed and understood all code">`.
