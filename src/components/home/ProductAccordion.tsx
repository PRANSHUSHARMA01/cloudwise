"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowRight } from "@/components/Icons";
import { estimate } from "@/lib/engine";
import { inr } from "@/lib/format";
import { DEFAULT_WORKLOAD, TEMPLATES } from "@/lib/templates";

const STEPS = [
  {
    id: "describe",
    n: "01",
    title: "Describe the workload",
    desc: "Pick a template or type users, storage, data out and the 24-hour traffic curve. Add OS, campus and sharing rules.",
  },
  {
    id: "recommend",
    n: "02",
    title: "Get a recommendation",
    desc: "One service model and one deployment model, with the exact rule ids that fired from your answers.",
  },
  {
    id: "cost",
    n: "03",
    title: "Compare monthly cost",
    desc: "On-demand IaaS, reserved IaaS, PaaS, SaaS and on-premise, split into compute, storage and data transfer.",
  },
  {
    id: "elastic",
    n: "04",
    title: "Simulate elasticity",
    desc: "See instances needed each hour against fixed-for-peak, the waste, the money saved and every SLA breach hour.",
  },
  {
    id: "mixed",
    n: "05",
    title: "Break-even & mixed plans",
    desc: "Find when on-premise overtakes each cloud option, and the cheapest mix of a reserved base plus on-demand peaks.",
  },
  {
    id: "share",
    n: "06",
    title: "Save, share, call the API",
    desc: "Every scenario gets its own link. Compare two side by side, export a PDF, or POST a workload to the API.",
  },
] as const;

type StepId = (typeof STEPS)[number]["id"];

function ArtPanel() {
  return (
    <div className="pv-art" aria-hidden="true">
      <svg viewBox="0 0 236 332" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#2c2622" strokeWidth="1">
          <circle cx="118" cy="150" r="26" />
          <circle cx="118" cy="150" r="52" />
          <circle cx="118" cy="150" r="86" />
          <circle cx="118" cy="150" r="124" />
          <ellipse cx="118" cy="150" rx="30" ry="124" transform="rotate(24 118 150)" />
          <ellipse cx="118" cy="150" rx="62" ry="132" transform="rotate(-32 118 150)" />
          <ellipse cx="118" cy="150" rx="108" ry="60" transform="rotate(14 118 150)" />
          <path d="M0 86 L140 122 L236 60 M0 190 L152 142 L236 206 M60 0 L120 332 M174 0 L146 332" />
          <path d="M118 150 L48 62 M118 150 L208 96 M118 150 L72 246 M118 150 L192 228" />
        </g>
        <g fill="#c95303">
          <circle cx="118" cy="150" r="4" />
          <rect x="46" y="60" width="6" height="6" />
          <rect x="205" y="93" width="6" height="6" />
          <circle cx="72" cy="246" r="3" />
          <circle cx="192" cy="228" r="3" />
        </g>
        <g fill="#2c2622" fontFamily="ui-monospace, monospace" fontSize="9">
          <text x="126" y="153">0,0</text>
          <text x="40" y="28">{"{0.6, 0.8}"}</text>
          <text x="142" y="292">{"{0.3, -0.4}"}</text>
        </g>
      </svg>
      <span className="pv-art-tag mono">ABES CLOUD · 30 DAYS</span>
    </div>
  );
}

export function ProductAccordion() {
  const [active, setActive] = useState<StepId>("describe");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const est = useMemo(() => estimate(DEFAULT_WORKLOAD), []);
  const el = est.elasticity;
  const r = est.recommendation;
  const activeIndex = STEPS.findIndex((s) => s.id === active);
  const step = STEPS[activeIndex];

  function onKeyDown(e: React.KeyboardEvent) {
    let next = activeIndex;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (activeIndex + 1) % STEPS.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (activeIndex - 1 + STEPS.length) % STEPS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = STEPS.length - 1;
    else return;
    e.preventDefault();
    setActive(STEPS[next].id);
    tabs.current[next]?.focus();
  }

  // cost visual: keep SaaS (off-scale) out of the bar scaling
  const costRows = est.options.filter((o) => o.id !== "saas");
  const costMax = Math.max(...costRows.map((o) => o.total));
  const saas = est.options.find((o) => o.id === "saas")!;

  // elasticity mini chart
  const chart = (() => {
    const W = 380, H = 128, T = 8, B = 18, L = 8;
    const top = Math.ceil(el.peakInstances * 1.25);
    const bw = (W - L * 2) / 24;
    const y = (v: number) => T + (H - T - B) * (1 - v / top);
    return { W, H, bw, y, L, top };
  })();

  // mixed plan sweep
  const mixed = (() => {
    const pts = est.mixedPlan.sweep;
    const W = 356, H = 104, T = 8, B = 8, L = 6;
    const max = Math.max(...pts.map((p) => p.total));
    const min = Math.min(...pts.map((p) => p.total));
    const x = (i: number) => L + (i / Math.max(pts.length - 1, 1)) * (W - L * 2);
    const y = (v: number) => T + (H - T - B) * (1 - (v - min * 0.92) / (max - min * 0.92 || 1));
    return { pts, W, H, x, y, best: pts.findIndex((p) => p.reserved === est.mixedPlan.reservedCount) };
  })();

  return (
    <div className="prod-grid" data-reveal-group>
      <div className="prod-list" role="tablist" aria-orientation="vertical" aria-label="How CloudWise works" onKeyDown={onKeyDown}>
        {STEPS.map((s, i) => {
          const on = s.id === active;
          return (
            <div key={s.id} className={"prod-item" + (on ? " on" : "")} data-reveal>
              <button
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`prod-tab-${s.id}`}
                aria-selected={on}
                aria-controls={`prod-panel-${s.id}`}
                tabIndex={on ? 0 : -1}
                className="prod-trigger"
                onClick={() => setActive(s.id)}
              >
                <span className="prod-n mono">{s.n}</span>
                <span className="prod-title">{s.title}</span>
              </button>
              {on && (
                <div className="prod-body">
                  <p>{s.desc}</p>
                  <Link href={s.id === "share" ? "/how-we-decide#api" : "/advisor"} className="btn primary">
                    {s.id === "share" ? "Read the API guide" : "See how it works"} <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div
        className="prod-visual"
        role="tabpanel"
        id={`prod-panel-${step.id}`}
        aria-labelledby={`prod-tab-${step.id}`}
        tabIndex={0}
        data-reveal
      >
        <div className="pv-stage">
          <div className="pv-dots" aria-hidden="true" />

          {active === "describe" && (
            <div className="pv pv-form">
              <div className="pv-card pv-work">
                <span className="pv-kicker mono">WORKLOAD · COLLEGE ERP</span>
                <div className="pv-chips">
                  {Object.values(TEMPLATES).map((t, i) => (
                    <span key={t.label} className={"pv-chip" + (i === 0 ? " on" : "")}>{t.label}</span>
                  ))}
                </div>
                <div className="pv-mini-bars" aria-hidden="true">
                  {DEFAULT_WORKLOAD.curve.map((v, i) => (
                    <i key={i} style={{ height: `${Math.max(6, (v / 260) * 100)}%`, "--i": i } as React.CSSProperties} />
                  ))}
                </div>
                <div className="pv-row">
                  <span><b>800</b> users</span>
                  <span><b>200</b> GB</span>
                  <span><b>150</b> GB out</span>
                  <span className="pv-live mono">LIVE</span>
                </div>
              </div>
              <div className="pv-float pv-prompt">
                <span className="mono">TRAFFIC · 24 HOURS</span>
                <p>260 req/s peak at 10:00. Quiet nights, busy class hours.</p>
              </div>
            </div>
          )}

          {active === "recommend" && (
            <div className="pv pv-reco">
              <div className="pv-card pv-reco-main">
                <div className="pv-reco-pair">
                  <div>
                    <span className="pv-kicker mono">SERVICE MODEL</span>
                    <b>{r.serviceModel}</b>
                  </div>
                  <div>
                    <span className="pv-kicker mono">DEPLOYMENT</span>
                    <b>{r.deploymentModel}</b>
                  </div>
                </div>
                <div className="pv-rule">
                  {r.reasons.map((x) => (
                    <div key={x.id}>
                      <span className="mono">{x.id}</span>
                      <p>{x.id === "S4" ? "No OS control needed; PaaS beats SaaS for 800 users." : "Data may leave campus, so public cloud pricing applies."}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pv-float pv-price">
                <span className="pv-kicker mono">RECOMMENDED PLAN</span>
                <b>{inr(r.recommendedPlan.monthly)}<small> / mo</small></b>
                <span>{r.recommendedPlan.label}</span>
              </div>
            </div>
          )}

          {active === "cost" && (
            <div className="pv pv-cost">
              <div className="pv-card pv-cost-card">
                <span className="pv-kicker mono">MONTHLY COST · 30 DAYS</span>
                <div className="pv-bars">
                  {costRows.map((o, i) => (
                    <div key={o.id} className="pv-barrow">
                      <span>{o.label}</span>
                      <div className="pv-bar"><i style={{ width: `${(o.total / costMax) * 100}%`, "--i": i } as React.CSSProperties} /></div>
                      <b className="mono">{inr(o.total)}</b>
                    </div>
                  ))}
                </div>
                <div className="pv-saas">
                  <span>SaaS</span>
                  <b className="mono">{inr(saas.total)}</b>
                  <em>off the scale · ₹150 per user</em>
                </div>
              </div>
              <div className="pv-float pv-best">
                <span className="pv-kicker mono">CHEAPEST LINE</span>
                <b>{inr(r.cheapest.total)}</b>
                <span>{r.cheapest.label}</span>
              </div>
            </div>
          )}

          {active === "elastic" && (
            <div className="pv pv-elastic">
              <div className="pv-card pv-chart-card">
                <span className="pv-kicker mono">INSTANCES PER HOUR · {el.target.label}</span>
                <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="pv-svg" role="img" aria-label="Instances needed each hour for the College ERP demo workload">
                  <line x1={chart.L} x2={chart.W - chart.L} y1={chart.y(el.peakInstances)} y2={chart.y(el.peakInstances)} stroke="#ffb020" strokeWidth="1.4" strokeDasharray="5 4" />
                  {el.rows.map((row) => (
                    <g key={row.hour}>
                      {row.breach && <rect x={chart.L + row.hour * chart.bw} y="6" width={chart.bw} height={chart.H - 24} fill="rgba(255,107,107,.16)" />}
                      <rect
                        className="pv-grow"
                        style={{ "--i": row.hour } as React.CSSProperties}
                        x={chart.L + row.hour * chart.bw + 2}
                        y={chart.y(row.needed)}
                        width={chart.bw - 4}
                        height={chart.y(0) - chart.y(row.needed)}
                        rx="2"
                        fill={row.breach ? "#ff8f6b" : "#7cc8ff"}
                      />
                      {row.hour % 4 === 0 && (
                        <text x={chart.L + row.hour * chart.bw + chart.bw / 2} y={chart.H - 4} textAnchor="middle" fill="rgba(255,255,255,.48)" fontSize="8" fontFamily="ui-monospace, monospace">
                          {String(row.hour).padStart(2, "0")}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
                <div className="pv-legend mono">
                  <span><i className="c-need" />needed</span>
                  <span><i className="c-fixed" />fixed for peak</span>
                  <span><i className="c-breach" />SLA breach</span>
                </div>
              </div>
              <div className="pv-float pv-stats">
                <div><span className="pv-kicker mono">WASTE</span><b>{el.wastePct}%</b></div>
                <div><span className="pv-kicker mono">SAVED / MO</span><b>{inr(el.savedPerMonth)}</b></div>
                <div><span className="pv-kicker mono">BREACH HOURS</span><b>{el.breachHours.length}</b></div>
              </div>
            </div>
          )}

          {active === "mixed" && (
            <div className="pv pv-mixed">
              <div className="pv-card pv-mixed-card">
                <span className="pv-kicker mono">MIXED PLAN · COST BY RESERVED COUNT</span>
                <svg viewBox={`0 0 ${mixed.W} ${mixed.H}`} className="pv-svg" role="img" aria-label="Monthly cost for each number of reserved instances">
                  <path className="pv-line" d={mixed.pts.map((p, i) => `${i ? "L" : "M"}${mixed.x(i)},${mixed.y(p.total)}`).join(" ")} fill="none" stroke="#7cc8ff" strokeWidth="2" />
                  {mixed.pts.map((p, i) => (
                    <circle
                      key={i}
                      className="pv-dot"
                      style={{ "--i": i } as React.CSSProperties}
                      cx={mixed.x(i)}
                      cy={mixed.y(p.total)}
                      r={i === mixed.best ? 5 : 2}
                      fill={i === mixed.best ? "#3ddbb8" : "#7cc8ff"}
                    />
                  ))}
                </svg>
                <div className="pv-mixed-meta">
                  <span>0 reserved · all on-demand</span>
                  <span>all reserved for peak</span>
                </div>
              </div>
              <div className="pv-float pv-mix">
                <span className="pv-kicker mono">CHEAPEST MIX</span>
                <b>{est.mixedPlan.reservedCount} × {est.mixedPlan.size}</b>
                <span>{inr(est.mixedPlan.total)} / month · saves {inr(est.mixedPlan.savingVsOnDemand)}</span>
              </div>
            </div>
          )}

          {active === "share" && (
            <div className="pv pv-share">
              <div className="pv-card pv-share-card">
                <span className="pv-kicker mono">SAVED SCENARIO</span>
                <div className="pv-url">
                  <span className="mono">cloudwise.app/scenario/</span><b className="mono">k3x9a2q1</b>
                </div>
                <div className="pv-share-actions">
                  <span>Open</span><span>Compare</span><span>Export PDF</span>
                </div>
                <pre className="pv-code mono">{`POST /api/estimate
{ "users": 800, "storageGb": 200 }

200 OK  →  recommendation, 5 options,
          elasticity, break-even, mixed`}</pre>
              </div>
              <div className="pv-float pv-api-chip">
                <span className="mono">POST /api/scenarios</span>
                <b className="mono">201 Created</b>
              </div>
            </div>
          )}
        </div>

        <ArtPanel />
      </div>
    </div>
  );
}
