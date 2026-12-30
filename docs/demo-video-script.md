# CloudWise — demo video script (2:38)

**Runtime:** 2:38 · **Format:** 16:9, 1080p60, H.264/AAC · **Language:** English
**Live site:** https://cloudwise845.vercel.app · **Verified against live:** 31 Dec 2026
**Tone:** calm, confident, product-led. The numbers carry the story — no hype, no filler.

> One-line concept: a workload goes in, five cloud prices come out, and every rule behind the recommendation is in the open.

---

## 1. Before you record (10 minutes of setup)

**Browser / capture**
- Clean browser profile, full screen (F11), dark mode, zoom 100 % at 1920×1080 (or 1440×900 with 110–125 % zoom so the numbers read in the video). Bookmarks bar hidden, notifications off.
- Screen recorder at 60 fps (OBS / Loom / Screenity / Game Bar). Mouse highlight + click ripple on, cursor slightly enlarged.
- Music: soft ambient/electronic bed at −22 to −18 LUFS, ducked under the voice; tiny tick/whoosh on tab switches.

**Tabs open, left to right**
1. `/` — home
2. `/advisor` — opens already on the **College ERP** template: 800 users · 200 GB · 150 GB out/mo · 24-hour curve peaking at 260 req/s
3. `/how-we-decide`
4. `/scenarios`
5. `/scenario/DXyT3y2U` — the saved "Evaluator demo - College ERP" scenario
6. `/health`
7. A terminal (or HTTP client) with the `POST /api/estimate` call pre-typed, response ready.

**Recommended pre-record prep (30 seconds)**
- On `/advisor`, click **Food delivery** → scroll to **SAVE AS SCENARIO** → name it `Food delivery - 5,000 users` → save. Then `/compare` has two real scenarios and the side-by-side table works on camera instead of the "NEED TWO" empty state. (Skip this and Scene 8 just shows `/scenarios` + the scenario page.)
- Do **not** click the decorative `/scenario/k3x9a2q1` URL drawn in the home-page collateral illustration — it is set dressing and returns 404. Use the real scenario `/scenario/DXyT3y2U`.
- Never show a loading spinner or an error state. If a click misbehaves, cut around it.

---

## 2. Master timeline

| # | Time | Scene | Beat |
|---|------|-------|------|
| 1 | 0:00–0:06 | Cold open | The question |
| 2 | 0:06–0:21 | Product promise | Five models, seconds |
| 3 | 0:21–0:38 | Advisor — workload in | Live update, no submit |
| 4 | 0:38–0:59 | Recommendation | PaaS · ₹7,810 · rules S4/D4 |
| 5 | 0:59–1:16 | Cost comparison | Five prices side by side |
| 6 | 1:16–1:37 | Elasticity | 48.96 % waste · ₹5,640 saved · 5 breach hours |
| 7 | 1:37–1:51 | Break-even + best mix | Month 48 · ₹5,878 |
| 8 | 1:51–2:03 | Saved scenario & collateral | Postgres link · PDF · compare |
| 9 | 2:03–2:12 | How we decide | Every rule in the open |
| 10 | 2:12–2:27 | API · Neon · health | One app, identity in `/health` |
| 11 | 2:27–2:38 | Close | URL + end card |

---

### Scene 1 — Cold open · 0:00–0:06
**On screen:** Home `/`, top of page. Hero headline *"Cloud sizing for every workload."* Motion background alive; cursor still. Slow 8 % push-in.
**VO:** "Every cloud decision starts with one question: what will this workload really cost?"
**Caption:** `CloudWise · Cloud sizing and cost advisor` (fades in 0:01, out 0:05).

### Scene 2 — Product promise · 0:06–0:21
**On screen:** Smooth scroll to **Product** — *"A workload with a 24-hour curve can price five models in seconds."* Glide through the feature cards (Advisor engine) and the amber rate-card band. One continuous downward scroll, no scrolling back.
**VO:** "CloudWise answers it in seconds. Give it a workload and its 24-hour traffic curve, and it prices five service models — IaaS on-demand, IaaS reserved, PaaS, SaaS and on-premise — then tells you which one fits."
**Caption:** `5 service models · 1 rate card · seconds`

### Scene 3 — Advisor: workload in · 0:21–0:38
**On screen:** Click **Open advisor**. The page opens on the College ERP numbers. Click **Food delivery** (5,000 users, curve spikes to 560 req/s) — hold 0.6 s so the results flip — then click **College ERP** to bring back 800 users / 260 peak. Glide down the 24-hour bar chart and hover the 10 h peak bar (260).
**VO:** "Here's the advisor. It opens on the College ERP curve — 800 users, 200 gigabytes of storage, and 150 gigabytes out a month. Switch templates, or just describe your workload in plain English: every result updates live, with no submit button."
**Caption:** `Results update as you type — no submit button`
**Edit:** Slight zoom on the live results column when it flips; keep it under 1.5× speed.

### Scene 4 — Recommendation · 0:38–0:59
**On screen:** Recommendation tab (default). Read down the right column: **SERVICE MODEL PaaS · DEPLOYMENT MODEL Public · ₹7,810 / month · CHEAPEST OPTION ₹7,030 / month IaaS on-demand · PEAK VS AVERAGE 2.63× (260 / 98.75 req/s)**. Then highlight the two reason rows: **S4** and **D4**. Punch-in to 115 % on the ₹7,810 card when the price is spoken.
**VO:** "The recommendation: PaaS on the public cloud at ₹7,810 a month — backed by named rules, not a black box. Rule S4: no OS control is needed, and PaaS beats SaaS at this size. Rule D4: data may leave campus, so public pay-as-you-go applies. Peak traffic is 2.63 times average — and that shape matters."
**Caption:** `PaaS · Public · ₹7,810 / mo` → `Cheapest option: IaaS on-demand ₹7,030 / mo`

### Scene 5 — Cost comparison · 0:59–1:16
**On screen:** Click **Cost comparison**. Let all five rows land: IaaS on-demand **₹7,030** (CHEAPEST) · IaaS reserved **₹8,062** · PaaS **₹7,810** · SaaS **₹1,20,000** · On-premise **₹9,666.67**. Hover **IaaS on-demand** (Compute ₹5,880 · Storage ₹400 · Transfer ₹750), then hover **PaaS** (₹6,660 + ₹400 + ₹750). Only two tooltips — pick the two and cut.
**VO:** "Cost comparison puts all five models side by side: IaaS on-demand at ₹7,030, reserved at ₹8,062, PaaS at ₹7,810, on-premise at ₹9,667, and SaaS at ₹1,20,000 for 800 seats. Every price splits into compute, storage and transfer."
**Caption:** `₹7,030 · ₹8,062 · ₹7,810 · ₹9,667 · ₹1,20,000`
**Edit:** 115 % zoom on the totals column; 0.15 s cross-dissolve between the two breakdown tooltips.

### Scene 6 — Elasticity (the money shot) · 1:16–1:37
**On screen:** Click **Elasticity**. Chart draws: *fixed for peak · 4* vs *instances needed*. Zoom on the stat tiles in this order: **OVER-PROVISIONING WASTE 48.96 %** → **SAVED BY SCALING ₹5,640 / month** → **SLA BREACH HOURS 5 / 24** → **PEAK INSTANCES 4 VM Small**. Then point at a breach marker on the chart (08:00 · `scale up 1→2 · needs 3 · BREACH`) and the breach list line (`07:00, 08:00, 09:00, 14:00, 19:00`). Do not read the hourly table.
**VO:** "Now the number that matters. Pay for the peak all day and you waste 48.96 % — ₹5,640 a month. Scale elastically and the bill follows the curve. But CloudWise is honest: a one-hour delay to add an instance means five hours still breach SLA. Keep a spare, or scale on a forecast."
**Caption:** `48.96 % wasted at fixed peak` → `₹5,640 saved every month`
**Edit:** Highlight 48.96 % in amber; slow the pace on "five hours still breach SLA" and hold on the breach markers.

### Scene 7 — Break-even + best mix · 1:37–1:51
**On screen:** Click **Break-even** — point at *earliest crossover is month 48* and the 36 m hardware-life marker. Hard cut. Click **Mixed & hybrid** — zoom on *BEST MIX · 1 reserved VM Small* · *Reserved part ₹1,728* · *On-demand part ₹3,000* · **TOTAL / MONTH ₹5,878** and the line *"Saves ₹1,152 against pure on-demand and ₹2,184 against pure reserved."*
**VO:** "What about buying servers? Earliest break-even is month 48 — you'd be replacing 36-month hardware first. And the best of both? One reserved VM plus on-demand peaks: ₹5,878 a month, saving ₹1,152."
**Caption:** `Break-even: month 48` → `Best mix: ₹5,878 / mo`

### Scene 8 — Saved scenario & collateral · 1:51–2:03
**On screen:** Cut to `/scenario/DXyT3y2U` (already in Postgres). Circle the URL for a beat. Show the header chips **800 USERS · 200 GB STORAGE · 150 GB OUT / MO · SAVED 30 DEC 2026**, hover **Export PDF**, and show the five tabs carried over. Click **Compare with another** → `/compare`; pick the two saved scenarios and click **Compare** so the side-by-side table lands. Avoid opening the print dialog.
**VO:** "Save the estimate and it lands in Postgres with a permanent link — full breakdown, a five-section PDF, and side-by-side comparison with any other saved scenario."
**Caption:** `Permanent link · 5-section PDF · side-by-side compare`

### Scene 9 — How we decide · 2:03–2:12
**On screen:** `/how-we-decide`. Quick glide down: **01 Recommendation rules** (S1–S4, D1–D4 table), **02 Modelling assumptions**, and hover *"Change a number in src/config/params.ts and every screen follows."* The table is the visual — don't read rows aloud.
**VO:** "No black boxes. Every recommendation rule, assumption and formula is published right here — one config file drives every screen."
**Caption:** `Rules S1–S4 · D1–D4 · assumptions · formulas · one config`

### Scene 10 — API · Neon · health · 2:12–2:27
**On screen:** Cut to terminal (font 18–20 px, high contrast). Run the pre-typed call:
`curl -X POST https://cloudwise845.vercel.app/api/estimate -H "Content-Type: application/json" -d @workload.json`
Scroll the JSON to `"recommendedPlan": { "label": "PaaS", "monthly": 7810 }` and `"cheapest": { "label": "IaaS on-demand", "total": 7030 }`. Cut to `/health`:
`{"roll_no":"2500320100845","problem":2,"commit":"<latest>","name":"Pranshu Sharma","problem_statement":"Problem Statement 2","status":"ok"}`
**VO:** "It's one Next.js app with estimate, plain-English parsing and scenario APIs, backed by Neon Postgres. Even the health check carries the student identity — roll number, problem and commit."
**Caption:** `POST /api/estimate → PaaS · ₹7,810 / mo` → `GET /health → roll_no · problem · commit`

### Scene 11 — Close · 2:27–2:38
**On screen:** Back to home, scroll to **"Start sizing in seconds"** and the footer. At 2:31 slide to an end card over the dark hero:
**CloudWise — Cloud sizing for every workload.**
`cloudwise845.vercel.app`
`Cloud Hackathon 2026 · Problem 2 · Pranshu Sharma · Roll 2500320100845`
`Simulation only · fictional ABES Cloud rate card`
**VO:** "Five models. One rate card. Every rule in the open. CloudWise — cloud sizing for every workload. Try it at cloudwise845 dot vercel dot app."
**Edit:** Hold the end card 5 s with music fading out.

---

## 3. Clean voiceover read (teleprompter)

> Every cloud decision starts with one question: what will this workload really cost?
>
> CloudWise answers it in seconds. Give it a workload and its 24-hour traffic curve, and it prices five service models — IaaS on-demand, IaaS reserved, PaaS, SaaS and on-premise — then tells you which one fits.
>
> Here's the advisor. It opens on the College ERP curve — 800 users, 200 gigabytes of storage, and 150 gigabytes out a month. Switch templates, or just describe your workload in plain English: every result updates live, with no submit button.
>
> The recommendation: PaaS on the public cloud at ₹7,810 a month — backed by named rules, not a black box. Rule S4: no OS control is needed, and PaaS beats SaaS at this size. Rule D4: data may leave campus, so public pay-as-you-go applies. Peak traffic is 2.63 times average — and that shape matters.
>
> Cost comparison puts all five models side by side: IaaS on-demand at ₹7,030, reserved at ₹8,062, PaaS at ₹7,810, on-premise at ₹9,667, and SaaS at ₹1,20,000 for 800 seats. Every price splits into compute, storage and transfer.
>
> Now the number that matters. Pay for the peak all day and you waste 48.96 % — ₹5,640 a month. Scale elastically and the bill follows the curve. But CloudWise is honest: a one-hour delay to add an instance means five hours still breach SLA. Keep a spare, or scale on a forecast.
>
> What about buying servers? Earliest break-even is month 48 — you'd be replacing 36-month hardware first. And the best of both? One reserved VM plus on-demand peaks: ₹5,878 a month, saving ₹1,152.
>
> Save the estimate and it lands in Postgres with a permanent link — full breakdown, a five-section PDF, and side-by-side comparison with any other saved scenario.
>
> No black boxes. Every recommendation rule, assumption and formula is published right here — one config file drives every screen.
>
> It's one Next.js app with estimate, plain-English parsing and scenario APIs, backed by Neon Postgres. Even the health check carries the student identity — roll number, problem and commit.
>
> Five models. One rate card. Every rule in the open. CloudWise — cloud sizing for every workload. Try it at cloudwise845 dot vercel dot app.

*≈ 390 words → about 2:30 of speech at a relaxed 150–155 wpm, leaving breathing room across 11 scenes.*

---

## 4. Edit notes

- **Every number you say must be on screen when you say it** — punch in / zoom on ₹7,810, 48.96 %, ₹5,640, month 48, ₹5,878, the health JSON.
- **Hard cuts on clicks**, no scroll-backs, no dead air, no cursor wandering. If a take is slow, speed the scroll 1.3–1.5× (never speed the voice).
- **Captions on** (burned-in or platform captions); keep the lower-third captions above at 60–70 % opacity so they don't fight the UI.
- **Colour accent:** CloudWise amber (#F5A524-ish) for the three numbers that matter: 48.96 %, ₹5,640, month 48.
- **Trim to ~2:20 if needed:** drop Scene 2 to 9 s and Scene 9 to 5 s; nothing else changes.
- **No voiceover?** The scene sequence and captions still tell the whole story — put the VO lines on screen as full-sentence captions and keep the music.
- **Commit hash in `/health`** is whatever the latest deployment is; don't read it aloud, just let it sit on screen.

---

## 5. Verified fact sheet (live site, 31 Dec 2026)

| Fact | Value |
|---|---|
| Hero | "Cloud sizing for every workload." |
| Advisor default = College ERP | 800 users · 200 GB storage · 150 GB out/mo · curve 8 → 260 → 12 req/s |
| Peak / average | 260 / 98.75 req/s = **2.63×** |
| Recommendation (College ERP) | **PaaS · Public · ₹7,810 / month** |
| Reasons | **S4** (no OS control; PaaS ₹7,810 < SaaS ₹1,20,000 for 800 users) · **D4** (data may leave campus → public) |
| Cheapest option card | IaaS on-demand · ₹7,030 / month |
| Five models | IaaS on-demand ₹7,030 · IaaS reserved ₹8,062 · PaaS ₹7,810 · SaaS ₹1,20,000 · On-premise ₹9,666.67 |
| Cost splits | IaaS on-demand: 5,880 + 400 + 750 · PaaS: 6,660 + 400 + 750 · SaaS: 800 users × ₹150 · On-premise: 1 server, ₹6,666.67 amortised + ₹3,000 upkeep |
| Elasticity | waste **48.96 %** · saved **₹5,640 / mo** · **5 / 24** breach hours (07:00, 08:00, 09:00, 14:00, 19:00) · peak 4 VM Small · fixed peak ₹11,520 vs elastic ₹5,880 |
| Break-even | earliest crossover **month 48** (vs IaaS reserved); 60 vs on-demand; 50 vs PaaS; never vs mixed in 60 m; hardware life 36 m; on-prem ₹2,40,000 up front + ₹3,000/mo |
| Best mix | 1 reserved VM Small: ₹1,728 reserved + ₹3,000 on-demand = **₹5,878 / mo**, saves ₹1,152 vs pure on-demand, ₹2,184 vs pure reserved |
| Hybrid | 1 on-campus server + cloud burst = ₹10,416.67 / mo |
| Saved scenario used | `DXyT3y2U` — "Evaluator demo - College ERP" → `/scenario/DXyT3y2U` (200, Export PDF, 5 tabs) |
| API endpoints | `POST /api/estimate` · `POST /api/parse` · `GET/POST /api/scenarios` · `GET /api/scenarios/[id]` · `GET /health` |
| `/health` | `{"roll_no":"2500320100845","problem":2,"commit":"<latest>","name":"Pranshu Sharma","problem_statement":"Problem Statement 2","status":"ok"}` |
| Stack | Next.js (app + API routes) on Vercel · Neon Postgres |

---

## 6. Upload metadata (optional)

**Title:** CloudWise — cloud sizing and cost advisor in 2 minutes | Cloud Hackathon 2026, Problem 2
**Description:** CloudWise turns a 24-hour traffic curve into five priced cloud models and a rule-backed recommendation. Live: https://cloudwise845.vercel.app · Pranshu Sharma · Roll 2500320100845 · Simulation only, fictional ABES Cloud rate card. Chapters: 0:00 The question · 0:21 Advisor · 0:38 Recommendation · 0:59 Cost comparison · 1:16 Elasticity · 1:37 Break-even & best mix · 1:51 Saved scenario & PDF · 2:03 How we decide · 2:12 API, Neon & health · 2:27 Close.
**Thumbnail:** the advisor Recommendation column with **₹7,810 / mo** and **PaaS · Public** large, or the home hero headline over the motion background.
