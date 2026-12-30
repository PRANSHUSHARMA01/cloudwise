# CloudWise · UI design

## 1. Reference sites and what we took
Honest note first: the page fetcher returned structure and asset names, not CSS, and nothing at all about agentmail.to's visuals. So the table lists only cues that were observed. Colors and type are our own choices.

| Site | Observed cue | How CloudWise uses it |
|---|---|---|
| polar.sh | Dark theme, centered headline with one button, product screenshots in a row, "sculptural" cards with bright edges, four-column pricing | Centered hero with a live product panel, cards with a lit gradient edge, five-column rate-card section |
| sui.io | Announcement banner above the nav, gradient divider rule, numbered stack 01 to 06, `[ → ]` arrow links | Top banner ("simulation only"), gradient hairline dividers, numbered six-step flow, bracket-arrow links |
| ghost.ai | Glowing edge and horizon light, spec blocks, counters like "01 / 04", time-stamped feed, scan lines | Horizon glow behind the hero, spec tiles for numbers, hour-by-hour scaling feed, mono counters |
| agentmail.to | No visual information retrieved | Developer-tool tone: mono labels, short copy, API shown early |

## 2. Look
Dark, precise, calm. Numbers are the stars; color means something.

| Token | Value | Meaning |
|---|---|---|
| `--bg` | `#05070a` | page |
| `--panel` / `--panel2` | `#0a0f15` / `#0e151d` | cards |
| `--text` / `--muted` / `--dim` | `#e9eff6` / `#8896a8` / `#5d6b7c` | text levels |
| `--ice` / `--ice2` | `#7cc8ff` / `#3b8cff` | demand, instances, primary accent |
| `--amber` | `#ff9a4d` | fixed provisioning, waste, on-premise |
| `--good` | `#5eead4` | savings, cheapest |
| `--bad` | `#ff5d6c` | SLA breach, errors |

Type: system sans for text, system mono for labels, numbers and ids. Headline 40 to 82px, tight tracking (−0.03em). Labels: 11 to 12px mono uppercase.
Shape: 18px card radius, 10px controls, 1px lines at 8% white, lit-edge gradient border on cards.
Motion: slow horizon pulse, 14px rise on tab change, press-down on buttons. All disabled under `prefers-reduced-motion`.

## 3. Screens

### Home `/`
Banner → nav → hero (headline, 2 buttons) → live elasticity panel computed by the real engine → "six steps" numbered stack → rate-card 5 columns → closing CTA.

### Advisor `/advisor`  (the main screen)
```
┌─ Your workload ─────────┐ ┌ Recommendation | Cost | Elasticity | Break-even | Mixed ┐
│ plain-English box  [Fill]│ │  Service model     Deployment model                    │
│ template chips           │ │  [ PaaS ]          [ Public ]                          │
│ users / storage / out    │ │  Why: S4 … D4 …                                        │
│ mini bars + 24 inputs    │ │  [Recommended ₹] [Cheapest ₹] [Peak/avg]               │
│ 3 switches               │ └────────────────────────────────────────────────────────┘
│ name + [Save & share]    │
└──────────────────────────┘
```
Results recompute on every keystroke. Invalid fields get a red outline and a message; the right side lists what to fix.

Tabs: **Recommendation** (two big answers, reasons with rule ids, three spec tiles) · **Cost** (stacked compute/storage/transfer bars, five option cards, VM size table) · **Elasticity** (bars = needed, white step = serving, amber dashed = fixed, red columns = breach; 4 spec tiles; fixed vs elastic table; hour feed) · **Break-even** (cumulative lines, crossover dots, one tile per cloud option) · **Mixed & hybrid** (sweep chart, best mix tiles, hybrid tiles).

### Scenario `/scenario/{id}`
Title, id pill, one-line inputs summary, buttons: Export PDF, Compare, New. Same tabs. Print shows every section on white.

### Scenarios `/scenarios` and Compare `/compare`
Card grid of saved scenarios. Compare: two selects, delta table (green = B cheaper), two elasticity charts.

### How we decide `/how-we-decide`
Rules table (id, when, then, why), parameters, rate card, one card per formula, curl example.

## 4. States
Empty (no scenarios: explain and link), loading (button text changes), error (DB asleep, bad ids, bad input: plain sentence plus what to do), success toast. Never show a stack trace.

## 5. Accessibility
Labels on every input, `role=tab` with `aria-selected`, charts have `role=img` and `aria-label` and per-bar `<title>` tooltips, color is never the only signal (breach also has a dot and text), focus ring on all controls, 4.5:1 contrast on text.

## 6. Responsive
Two columns above 1020px, one below. Nav wraps on phones. Curve inputs go 6 → 4 columns. Tables scroll inside their card.

Screenshots of the built UI are in this folder: `home.png`, `elastic.png`, `cost.png`, `be.png`, `mixed.png`.
