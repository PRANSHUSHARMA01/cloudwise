# CloudWise · full project plan
Cloud Hackathon 2026 · Problem 2 · individual · 48 hours · 100 marks (scaled to 10)

## 1. What we are building
A web app that tells a startup how to run its workload on the fictional ABES Cloud. It recommends **one service model** (IaaS, PaaS or SaaS) and **one deployment model** (public, private, hybrid or community), prices five options for a 30-day month, replays a 24-hour traffic curve to show elasticity, and saves scenarios behind shareable links.

Concepts it demonstrates (Units 1 to 3): on-demand, elasticity, measured service, pay-as-you-go, IaaS/PaaS/SaaS, public/private/hybrid/community.

## 2. Where the 100 marks come from

| Criterion | Marks | What earns it | Where it lives |
|---|---|---|---|
| Live deployment | 15 | Frontend, backend and `/health` work; commit matches repo | Vercel project, `src/app/health/route.ts` |
| Cloud architecture and concepts | 20 | Right service per layer, models explained, stateless, no secrets | README section 3, `docs/architecture.png`, `.env.example` |
| Functionality | 20 | All must-haves correct with page-1 parameters | `src/lib/engine.ts`, tests in `tests/` |
| Code quality and GitHub | 10 | Readable code, full README, steady commits | one config file, pure engine, commit every few hours |
| Innovation and bonus | 10 | Two or more bonuses | break-even, mixed plan, PDF export, plain-English input (all four built) |
| UI and UX | 5 | Clean screens, clear errors | `docs/DESIGN.md`, inline field errors, empty and error states |
| Documentation and video | 10 | Correct diagram, 2 to 3 min video | `docs/architecture.png`, script in section 9 |
| Viva | 10 | Explain any file, make a live change | section 8 |

Penalties to avoid: dead link at evaluation (capped at 40), commits after the deadline, copied code, undeclared AI use.

## 3. Scope

**Must-have (build in this order, redeploy after each)**
1. Config file with parameters and rate card
2. Workload form (users, 24 values or template, storage, data out, OS control, data on campus)
3. Recommendation engine plus the "How we decide" page listing every rule
4. Monthly cost comparison: on-demand IaaS, reserved IaaS, PaaS, SaaS, on-premise (compute, storage, transfer separate)
5. Elasticity simulator: chart, waste %, money saved, every SLA breach hour
6. Saved scenarios in Postgres with `/scenario/{id}`
7. Side-by-side compare of two scenarios
8. `POST /api/estimate`, documented in the README
9. `GET /health`

**Bonus (all four are built)**: break-even chart, mixed plan (cheapest reserved + on-demand mix found automatically), PDF export (print stylesheet, "Save as PDF"), plain-English input (built-in parser, optional free Hugging Face model).

**Extras beyond the brief**: hybrid-plan costing (campus servers plus cloud burst), optional "shared with other incubator startups" switch that enables community cloud.

## 4. Architecture
Next.js (App Router) on Vercel: pages and API routes in one project. Postgres on Neon for scenarios. Pure engine in `src/lib/engine.ts` runs in the browser (instant results) and on the server (API, saved results). See `docs/architecture.png`.

- Stateless: nothing in memory or on disk; a redeploy loses no data.
- Secrets only in environment variables; `.env.example` lists names.
- Zero cost: Vercel Hobby, Neon Free, GitHub Free. No card, ever.

## 5. Rules and formulas (single source of truth)
- Instances needed in an hour = max(1, ceil(rps ÷ (capacity × 0.7)))
- IaaS on-demand = Σ hourly instances × price × 30, cheapest of three sizes
- Reserved = peak instances × price × 0.6 × 720, cheapest size
- PaaS = Σ hourly instances (150 req/s) × ₹6 × 30
- SaaS = users × ₹150 (storage and transfer included)
- On-premise = peak servers (400 req/s) × (240000 ÷ 36 + 3000)
- Storage = GB × ₹2, transfer = GB out × ₹5 (IaaS and PaaS)
- Serving in hour h = min(needed[h], needed[h−1]); hour 0 starts warm. Breach when serving < needed.
- Waste % = 1 − Σ needed ÷ (24 × peak). Saved = (fixed − elastic) × 30.
- Rules S1 to S4 and D1 to D4 are in `RULES` (`engine.ts`) and render on `/how-we-decide`.

### Assumptions to confirm with the coordinator
The rate card leaves these open. They are switches in `src/config/params.ts` (`MODEL`), so changing one takes seconds.
1. SaaS price includes storage and transfer (`saasIncludesStorageTransfer`).
2. On-premise pays no cloud storage or transfer (`onPremChargesStorageTransfer`).
3. Scale-down is instant; only scale-up is delayed.
4. Data-out GB is per month.
5. Cost comparison uses the ideal hourly schedule; the simulator adds the delay.

## 6. Data model
`scenarios(id TEXT PK, name TEXT, workload JSONB, result JSONB, created_at TIMESTAMPTZ)`. Created automatically on first use. `id` is 8 URL-safe random characters.

## 7. 48-hour schedule

| Hours | Do | Done when |
|---|---|---|
| 0 to 2 | Public repo, first commit, accounts (Vercel, Neon) with college email | repo exists |
| 2 to 8 | Config file, hello world with `/health` deployed | `/health` returns JSON on the live URL |
| 8 to 14 | Engine + tests | `npm test` green on page-1 values |
| 14 to 22 | Form, recommendation, cost comparison | screens work locally and live |
| 22 to 30 | Elasticity simulator, How we decide | breach hours visible |
| 30 to 36 | Postgres, save/share, compare, estimate API | `/scenario/{id}` opens in a private window |
| 36 to 42 | Bonuses, error and empty states, mobile check | edge cases pass |
| 42 to 46 | README, diagram, 2 to 3 min video | all links open |
| 46 to 48 | Submit the form early | confirmation received |

Commit every few hours with real messages. After the deadline: do not push or redeploy; open the app once a day for 7 days.

## 8. Viva preparation
Questions the evaluator is likely to ask, and the short answers:
- *Which files hold the parameters?* `src/config/params.ts`.
- *What happens with 800 users at once?* README section 5: CDN absorbs pages, functions scale out, the database is the first thing to strain.
- *Why is it stateless?* State is in Postgres; functions are disposable.
- *Why PaaS for hosting?* We upload code, the platform manages OS, runtime and scaling.
- *Why did hour 8 breach?* Demand rose from 2 to 3 instances; the new one arrives next hour.

Likely live changes (each is one edit in `params.ts`, then redeploy): target utilisation 70% to 60%; Small price ₹4 to ₹5; reserved discount 40% to 30%; scale-up delay; `onPremChargesStorageTransfer` to true.

## 9. Demo video script (2 to 3 minutes)
0:00 problem in one line · 0:15 advisor with College ERP template, recommendation reasons · 0:50 cost tab, point at compute/storage/transfer · 1:20 elasticity tab: waste, saved, breach hours, switch size · 1:50 save, open the share link, compare two scenarios · 2:20 break-even, mixed plan, Export PDF · 2:40 `/health` and the architecture diagram.

## 10. Submission checklist
Deployed URL · `/health` URL · public repo with commits inside the 48 hours · demo video (unlisted) · `architecture.png` · services per layer text · test login (none needed: say "no login") · AI tools declared (README section 8 and the form) · declaration ticked.

## 11. Risks
| Risk | Answer |
|---|---|
| Neon cold start slows the first save | friendly error and retry text; open the app daily |
| Supabase pauses after a week idle (if used instead) | open every few days |
| Function pool exhaustion | pool max 3, use Neon pooled string |
| Different reading of an ambiguous price rule | one switch per assumption, documented on `/how-we-decide` |
| Looking like copied code | change names, understand every file; viva is on your own explanation |
