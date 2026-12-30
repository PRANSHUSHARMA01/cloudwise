"use client";
import { useMemo, useRef, useState } from "react";
import { Cloud, Layers, Sliders } from "@/components/Icons";
import { estimate } from "@/lib/engine";
import { inr } from "@/lib/format";
import { DEFAULT_WORKLOAD } from "@/lib/templates";

const TABS = [
  {
    id: "advisor",
    label: "Advisor engine",
    kicker: "01 Programmatic sizing",
    Icon: Cloud,
    title: "Advisor engine",
    cells: [
      ["INPUT", "Describe the workload in a form, a template or plain English. Nothing is hidden behind a sign-up."],
      ["RECOMMENDATION", "One service model and one deployment model, with the rule ids that fired to get there."],
      ["CONSTRAINTS", "OS control, campus data and incubator sharing are checked before price is compared."],
      ["PRICING", "Compute, storage and data transfer are split on every option, so nothing hides in one number."],
    ],
  },
  {
    id: "elasticity",
    label: "Elasticity simulator",
    kicker: "02 Events and context",
    Icon: Sliders,
    title: "Elasticity simulator",
    cells: [
      ["HOURLY CURVE", "24 values of requests per second. The peak sizes your fleet; the curve shows what you actually need."],
      ["SCALE-UP DELAY", "An instance ordered in hour h serves from hour h+1. Scale-down is instant."],
      ["WASTE", "Over-provisioning waste = 1 − needed instance-hours ÷ fixed-for-peak instance-hours."],
      ["BREACH HOURS", "Any hour where serving capacity falls below what the traffic needs is flagged as an SLA breach."],
    ],
  },
  {
    id: "scenarios",
    label: "Scenarios & compare",
    kicker: "03 Control and scale",
    Icon: Layers,
    title: "Scenarios and compare",
    cells: [
      ["SHARE LINKS", "Save a scenario to Postgres and get a permanent link with the full breakdown."],
      ["SIDE BY SIDE", "Pick any two saved scenarios and compare every cost line, breach count and recommendation."],
      ["REST API", "The same engine answers POST /api/estimate. Bad values return 422 with a list of messages."],
      ["PDF EXPORT", "Every saved scenario prints as a clean report with all five sections shown at once."],
    ],
  },
] as const;

export function FeaturesTabs() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("advisor");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const est = useMemo(() => estimate(DEFAULT_WORKLOAD), []);
  const el = est.elasticity;
  const idx = TABS.findIndex((t) => t.id === active);
  const tab = TABS[idx];

  function onKeyDown(e: React.KeyboardEvent) {
    let next = idx;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % TABS.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setActive(TABS[next].id);
    refs.current[next]?.focus();
  }

  // mini elasticity chart points
  const pts = (() => {
    const W = 908, H = 300, T = 34, B = 34, L = 30;
    const top = Math.ceil(el.peakInstances * 1.3);
    const bw = (W - L - 20) / 24;
    const y = (v: number) => T + (H - T - B) * (1 - v / top);
    return { W, H, T, B, L, bw, y };
  })();

  return (
    <div className="fts" data-reveal-group>
      <div className="fts-tabs" role="tablist" aria-orientation="vertical" aria-label="CloudWise features" onKeyDown={onKeyDown}>
        {TABS.map((t, i) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              ref={(node) => {
                refs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`ft-tab-${t.id}`}
              aria-selected={on}
              aria-controls={`ft-panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              className={"ft-tab" + (on ? " on" : "")}
              onClick={() => setActive(t.id)}
              data-reveal
            >
              <span className="ft-tab-top">
                <t.Icon size={22} />
                <span className="ft-tab-label mono">{t.label}</span>
              </span>
              <span className="ft-tab-num mono">0{i + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="ft-panel" role="tabpanel" id={`ft-panel-${tab.id}`} aria-labelledby={`ft-tab-${tab.id}`} tabIndex={0} data-reveal>
        <h3 key={`t-${tab.id}`}>{tab.title}</h3>
        <div className="ft-rule" />
        <div className="ft-cells" key={`c-${tab.id}`}>
          {tab.cells.map(([k, v], ci) => (
            <div key={k} className="ft-cell" style={{ "--i": ci } as React.CSSProperties}>
              <span className="ft-k mono">{k}</span>
              <p>{v}</p>
            </div>
          ))}
        </div>

        <div className="ft-art">
          {active === "advisor" && (
            <div className="ft-scene ft-scene-advisor" aria-hidden="true">
              <svg className="ft-grid" viewBox="0 0 908 300" preserveAspectRatio="none">
                <g className="ft-dash" stroke="rgba(255,255,255,.22)" strokeWidth="1" fill="none">
                  <path d="M0 60 L908 236 M0 120 L908 296 M0 0 L908 176 M0 0 L300 300 M180 0 L520 300 M420 0 L760 300 M660 0 L908 250 M0 180 L260 300" />
                </g>
              </svg>
              <div className="ft-envelope ft-env-a">
                <span className="ft-env-lid" />
                <span className="ft-env-dot" />
                <span className="ft-env-cap mono">PaaS · PUBLIC</span>
              </div>
              <div className="ft-envelope ft-env-b">
                <svg viewBox="0 0 220 200" className="ft-env-art">
                  <g fill="none" stroke="#8b7b6c" strokeWidth="1">
                    <circle cx="110" cy="86" r="26" /><circle cx="110" cy="86" r="50" />
                    <path d="M10 20 L130 120 L210 40 M110 86 L40 160 M110 86 L190 150" />
                  </g>
                  <circle cx="110" cy="86" r="5" fill="#ff6600" />
                </svg>
              </div>
              <div className="ft-envelope ft-env-c">
                <div className="ft-env-c-head">
                  <b>CloudWise</b>
                  <span className="ft-env-c-dot" />
                </div>
                <div className="ft-env-tag mono">
                  <span>INDIA · 30 DAYS</span>
                  <span>PLAN · PaaS</span>
                  <span>COST · {inr(est.recommendation.recommendedPlan.monthly)}</span>
                  <span>REF · {est.recommendation.cheapest.id.toUpperCase()}</span>
                </div>
              </div>
            </div>
          )}

          {active === "elasticity" && (
            <div className="ft-scene ft-scene-elastic" aria-hidden="true">
              <svg viewBox={`0 0 ${pts.W} ${pts.H}`} className="ft-elastic-svg">
                {el.rows.map((row) => (
                  <g key={row.hour}>
                    {row.breach && <rect className="ft-breach" x={pts.L + row.hour * pts.bw} y="20" width={pts.bw} height={pts.H - 46} fill="rgba(255,107,107,.18)" />}
                    <rect
                      className="ft-bar"
                      style={{ "--i": row.hour } as React.CSSProperties}
                      x={pts.L + row.hour * pts.bw + 7}
                      y={pts.y(row.needed)}
                      width={pts.bw - 14}
                      height={pts.y(0) - pts.y(row.needed)}
                      rx="4"
                      fill={row.breach ? "#ff9a73" : "#7cc8ff"}
                    />
                    <text x={pts.L + row.hour * pts.bw + pts.bw / 2} y={pts.H - 12} textAnchor="middle" fill="rgba(255,255,255,.5)" fontSize="10" fontFamily="ui-monospace, monospace">
                      {row.hour % 3 === 0 ? String(row.hour).padStart(2, "0") : ""}
                    </text>
                  </g>
                ))}
                <line className="ft-peak" x1={pts.L} x2={pts.W - 20} y1={pts.y(el.peakInstances)} y2={pts.y(el.peakInstances)} stroke="#ffb020" strokeWidth="1.6" strokeDasharray="8 6" />
                <text x={pts.W - 26} y={pts.y(el.peakInstances) - 9} textAnchor="end" fill="#ffb020" fontSize="11" fontFamily="ui-monospace, monospace">fixed for peak · {el.peakInstances}</text>
              </svg>
              <div className="ft-float-card">
                <span className="mono">BREACH HOURS</span>
                <b>{el.breachHours.map((h) => String(h).padStart(2, "0") + ":00").join(" · ")}</b>
                <em>{el.wastePct}% waste if fixed · {inr(el.savedPerMonth)} saved</em>
              </div>
            </div>
          )}

          {active === "scenarios" && (
            <div className="ft-scene ft-scene-scenarios" aria-hidden="true">
              <svg className="ft-grid" viewBox="0 0 908 300" preserveAspectRatio="none">
                <g className="ft-dash ft-dash-slow" stroke="rgba(255,255,255,.2)" strokeWidth="1" fill="none">
                  <path d="M0 40 L908 260 M0 110 L908 300 M0 0 L560 300 M240 0 L760 300 M620 0 L908 190" />
                </g>
              </svg>
              <div className="ft-doc ft-doc-a">
                <span className="mono">SCENARIO A · COLLEGE ERP</span>
                <b>{inr(est.recommendation.cheapest.total)}<small> cheapest / mo</small></b>
                <div className="ft-doc-bars">
                  <i style={{ width: "58%", "--i": 0 } as React.CSSProperties} />
                  <i style={{ width: "67%", "--i": 1 } as React.CSSProperties} />
                  <i style={{ width: "65%", "--i": 2 } as React.CSSProperties} />
                </div>
                <em>{est.recommendation.cheapest.label} · {el.breachHours.length} breach hours</em>
              </div>
              <figure className="ft-sheet">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/art/scenario-invoice.png" alt="" width={960} height={720} loading="lazy" decoding="async" />
              </figure>
              <div className="ft-float-card ft-float-api">
                <span className="mono">POST /api/scenarios</span>
                <b className="mono">201 Created</b>
              </div>
            </div>
          )}
        </div>
        <div className="ft-panel-lip" aria-hidden="true" />
      </div>
    </div>
  );
}
