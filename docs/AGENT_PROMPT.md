# Prompt for the coding agent

Copy everything below the line into your coding agent (Claude Code, Codex, Cursor, etc.). If the agent can see the `cloudwise/` folder, it should treat that code as the reference implementation and improve it; if not, it can build from this text alone.

---

You are building **CloudWise**, a web app for a university cloud-computing hackathon (Problem 2). Work in a fresh public GitHub repo. Follow every rule below exactly. Where a rule is marked *assumption*, implement it as a boolean or constant in the config file so it can be flipped in one line.

## Goal
A service-model and cost advisor for startups. It recommends one service model and one deployment model, compares monthly cost of five options, simulates elastic scaling over a 24-hour traffic curve, saves scenarios with shareable URLs, and exposes a REST API. All prices come from a **fictional** "ABES Cloud" rate card. Nothing is ever charged.

## Hard constraints
- Stack: **Next.js (App Router, TypeScript) on Vercel Hobby** (pages + route handlers as serverless functions), **Postgres on Neon free** via the `pg` package. No card, no paid plan, no other paid service.
- **Stateless**: nothing important in server memory or on disk. A redeploy loses no data.
- No secrets in the repo. Env vars only. Ship `.env.example` with names only: `DATABASE_URL`, `ROLL_NO`, `HF_TOKEN` (optional), `HF_MODEL` (optional).
- `GET /health` returns JSON exactly like `{ "roll_no": "<ROLL_NO env>", "problem": 2, "commit": "<first 7 chars of VERCEL_GIT_COMMIT_SHA>" }`.
- **All system parameters and prices in one file**: `src/config/params.ts`. No number from the lists below may appear anywhere else.
- Plain CSS (no UI library needed). SVG charts written by hand. Keep dependencies minimal: `next`, `react`, `react-dom`, `pg`; dev: `typescript`, `vitest`, `pg-mem`.

## System parameters
| Name | Value |
|---|---|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour (a new instance serves traffic from the next hour) |
| Month | 30 days = 720 hours |

`instancesNeeded(rps, capacity) = max(1, ceil(rps / (capacity × 0.7)))`. Subtract 1e-9 before `ceil` so floating-point noise adds no phantom instance.

## Rate card (ABES Cloud, fictional)
| Option | Price | Capacity |
|---|---|---|
| IaaS VM Small (2 vCPU, 4 GB) | ₹4 / hour | 100 req/s |
| IaaS VM Medium (4 vCPU, 8 GB) | ₹8 / hour | 200 req/s |
| IaaS VM Large (8 vCPU, 16 GB) | ₹16 / hour | 400 req/s |
| Reserved IaaS (any size) | 40% off, charged for all 720 hours | same as on-demand |
| PaaS app instance | ₹6 / hour, scales one instance at a time | 150 req/s |
| SaaS | ₹150 per user per month | unlimited |
| On-premise server (= VM Large) | ₹2,40,000 one-time over 36 months + ₹3,000 / month | 400 req/s |
| Storage | ₹2 per GB-month | – |
| Data transfer out | ₹5 per GB | – |

## Workload input
`users` (integer ≥ 1), `curve` (exactly 24 numbers: requests per second for hours 0 to 23, each ≥ 0), `storageGb` (≥ 0), `dataOutGb` (≥ 0, per month), `needsOsControl` (boolean), `dataOnCampus` (boolean), optional `sharedWithIncubator` (boolean, default false). Provide templates "College ERP", "Food delivery", "Exam results day", "Steady internal API" (24 values each, with at least one sharp rise so SLA breaches show). Validate on both client and server with plain-language messages; the API returns `422 { error, details[] }` for bad values and `400` for invalid JSON.

## Engine (pure functions in `src/lib/engine.ts`, no I/O, runs in browser and server)

### Cost options (30-day month; compute, storage and transfer reported separately; total = sum)
1. **IaaS on-demand**: for each size, compute = Σ over 24 hours of `instancesNeeded(rps, cap)` × price × 30. Show the cheapest size (ties go to the smaller). Also return all three for a size-check table.
2. **IaaS reserved**: for each size, peak = max hourly instances; compute = peak × price × 0.6 × 720. Cheapest size.
3. **PaaS**: Σ hourly instances (cap 150) × ₹6 × 30.
4. **SaaS**: users × ₹150. *Assumption `saasIncludesStorageTransfer = true`*: storage and transfer are 0 for SaaS.
5. **On-premise**: servers = peak hourly instances at cap 400; compute = servers × (240000 / 36 + 3000). *Assumption `onPremChargesStorageTransfer = false`*: storage and transfer are 0 for on-premise.
- Storage = `storageGb` × 2; transfer = `dataOutGb` × 5 (for options 1 to 3).

### Recommendation (rules shown verbatim on a "How we decide" page; render the list from the same data the engine uses)
Service model, first match wins:
- **S1** `dataOnCampus` → IaaS (the only campus option on the rate card is the on-premise server, managed like a VM)
- **S2** `needsOsControl` → IaaS
- **S3** SaaS total ≤ PaaS total → SaaS
- **S4** otherwise → PaaS
Deployment model, first match wins (peak/avg = peak rps ÷ average rps; bursty means > 1.5):
- **D1** data on campus and not bursty → Private
- **D2** data on campus and bursty → Hybrid
- **D3** not on campus and `sharedWithIncubator` → Community
- **D4** otherwise → Public
Return the fired rules with a sentence built from the inputs (numbers included), the cost of the matching plan (Private → on-premise; Hybrid → hybrid plan; SaaS → SaaS; PaaS → PaaS; IaaS public/community → the cheapest of on-demand, reserved, mixed), and the overall cheapest option.

### Elasticity simulator
For a chosen target (Small, Medium, Large or PaaS; default = the cheapest on-demand size):
- `needed[h]` as above. `peak = max(needed)`.
- *Assumption*: scale-down is instant, only scale-up is delayed, and hour 0 starts warm. So `serving[0] = needed[0]` and `serving[h] = min(needed[h], needed[h-1])`. An **SLA breach hour** is any hour with `serving[h] < needed[h]`; also report utilisation = rps ÷ (serving × cap) and flag > 100% as overload.
- Fixed cost/month = peak × 24 × price × 30. Elastic cost/month = Σ needed × price × 30 (this matches the comparison table). **Saved** = fixed − elastic. **Waste %** = (1 − Σ needed ÷ (24 × peak)) × 100.
- Chart: bars = needed per hour, white step line = serving, amber dashed line = fixed for peak, red columns + dots on breach hours. Include hover titles and an hour-by-hour feed ("07:00 · 90 req/s · scale up 1→2").

### Bonuses (build all four)
- **Break-even**: cumulative on-premise cost (servers × 240000 up front + servers × 3000 + extras per month) vs cumulative cost of IaaS on-demand, IaaS reserved, PaaS and the mixed plan, months 0 to 60. For each cloud option report the first month on-premise is ≤ cloud, or "never". Draw all lines; mark crossovers.
- **Mixed plan**: for each VM size and each reserved count N from 0 to peak: cost = N × price × 0.6 × 720 + Σ max(0, needed[h] − N) × price × 30. Pick the global minimum; show the sweep chart, the best N, size, parts, total, and savings vs pure on-demand and pure reserved.
- **PDF export**: a print stylesheet that shows every result section on white; the button calls `window.print()` ("Save as PDF").
- **Plain English input**: `POST /api/parse {text}` → form values. Always work with a built-in keyword parser (users, GB with TB conversion, "data out/egress" vs storage context, OS-control words, campus words, template keywords). If `HF_TOKEN` and `HF_MODEL` are set, call a free Hugging Face chat model for JSON and merge over the rule result; on any failure silently fall back to the parser. Return `source: "ai" | "rules"`.
- Extra: **hybrid plan** = k on-campus servers + on-demand VM Large for the overflow; pick k ≥ 1 that minimises the monthly total.

## Pages
`/` landing · `/advisor` (form left, results right with tabs: Recommendation, Cost comparison, Elasticity, Break-even, Mixed & hybrid; results recompute live as the user types) · `/scenario/[id]` (saved result, Export PDF, Compare, New) · `/scenarios` (list) · `/compare?a=&b=` (two selects, delta table, two elasticity charts) · `/how-we-decide` (rules, parameters, rate card, every formula, curl example).
Error and empty states in plain language (database asleep, unknown id, fewer than two scenarios). Never show a stack trace.

## API
- `GET /health`
- `POST /api/estimate` body = workload (+ optional `target`) → `{ workload, summary, recommendation, options[], vmAlternatives, elasticity, breakEven, mixedPlan, hybridPlan }`
- `POST /api/scenarios {name, workload}` → `201 { id, url: "/scenario/<id>" }` (id = 8 URL-safe random chars; store workload and the computed result as JSONB)
- `GET /api/scenarios`, `GET /api/scenarios/[id]` (`404` if missing; `503` with a friendly message if the DB is not configured or unreachable)
- `POST /api/parse`
Create table `scenarios(id TEXT PRIMARY KEY, name TEXT, workload JSONB, result JSONB, created_at TIMESTAMPTZ DEFAULT now())` automatically on first use (`CREATE TABLE IF NOT EXISTS`). Use a pool of max 3 connections.

## Visual design (dark, precise; mixes cues from four reference sites)
- Tokens: bg `#05070a`; cards `#0a0f15→#0e151d` with a 1px lit-edge gradient border (ice-blue top-left, amber bottom-right); text `#e9eff6`, muted `#8896a8`; ice `#7cc8ff` / `#3b8cff` for demand and primary; amber `#ff9a4d` for fixed provisioning, waste and on-premise; teal `#5eead4` for savings and cheapest; red `#ff5d6c` for SLA breach and errors.
- System sans + system mono (mono for labels, numbers, ids). Hero headline 40–82px with tight tracking and a white→grey gradient.
- From polar.sh: centered hero with one primary button, live product panel under it, glowing-edge cards, 5-column rate-card section.
- From sui.io: announcement banner above the nav ("Simulation only. Prices come from the fictional ABES Cloud rate card."), gradient hairline dividers, numbered 01–06 flow list, `[ → ]` text links.
- From ghost.ai: horizon glow (amber→blue radial) behind the hero, spec tiles (mono label + big number), hour-by-hour feed list.
- agentmail.to: developer-tool tone (short copy, mono labels, API example shown early).
- Color is never the only signal (breach = red column + dot + text). Labels on all inputs, `role=tab` tabs, `aria-label` on charts, focus rings, `prefers-reduced-motion` respected. Responsive: two columns ≥ 1020px, one below, no horizontal page scroll at 390px.

## Tests (vitest) — these must pass
Use these exact numbers.
1. `instancesNeeded(70,100)=1`, `(70.01,100)=2`, `(0,100)=1`, `(140,200)=1`, `(141,200)=2`, `(106,150)=2`.
2. Flat 70 req/s, 100 users, 100 GB, 10 GB out: on-demand compute 2880 (storage 200, transfer 50, total 3130); reserved compute 1728; PaaS compute 4320; SaaS compute 15000 (storage + transfer 0); on-premise compute 9666.67.
3. Curve of 10 req/s with hours 5 and 6 at 150, on Small: breach hours = [5]; serving[5]=1, serving[6]=3; peak 3; fixed 8640/month; elastic 3360; saved 5280; waste 61.11%.
4. Data on campus + flat 60 req/s → IaaS + Private. Default workload with campus data → Hybrid. 10 users, no OS control, flat 70 → SaaS (1500 ≤ 4320). 100 users, same → PaaS (15000 > 4320).
5. Mixed plan total ≤ pure on-demand and ≤ pure reserved for every template.
6. College ERP template (800 users, 200 GB, 150 GB out, no OS control, not campus), Small: on-demand compute 5880, reserved compute 6912, PaaS compute 6660, SaaS 120000, on-premise 9666.67; storage 400 and transfer 750 on the first three; breach hours [7, 8, 9, 14, 19]; waste 48.96%; saved 5640; mixed plan = 1 reserved Small, total 5878.
7. Validation rejects `users=-5`, a 3-value curve, non-boolean flags with readable messages. Save/read a scenario against `pg-mem`; unknown or malformed ids return null.

## Deliverables
Deployed Vercel URL · `/health` · public repo with steady commits from the student's own account (commit after each working feature; first deployable "hello world + /health" by hour 8) · `README.md` using exactly this section order: 1 Project overview (name, student name and roll number, problem, summary ≤ 15 words) · 2 System parameters (values and the file path) · 3 Technical architecture (diagram plus frontend/backend/database/storage, where each runs, service model of each and why) · 4 Proof of zero cost · 5 Scaling to 800 users (what fails first and how elasticity handles it) · 6 Setup and API (local run, env var names, every endpoint, estimate example) · 7 Important links · 8 Declaration with AI tools used · `docs/architecture.png` (PNG or PDF).

## How to work
1. Plan the file tree, then build in this order: config → engine → tests (run them) → API routes → pages → styling → README.
2. After each step run `npm test`, `npx tsc --noEmit`, and `npm run build`.
3. Do not invent prices or rules. If something is ambiguous, pick the simplest reading, put it behind a named constant in `params.ts`, and list it in the README under "Assumptions".
4. Write code a second-year student can explain line by line in a viva: small files, clear names, comments that say why. No clever abstractions.
5. Finish by printing the commands to deploy (connect repo to Vercel, add `DATABASE_URL` and `ROLL_NO`) and a checklist of what the student must do by hand (accounts, env vars, demo video, submission form).
