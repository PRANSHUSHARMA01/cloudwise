"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { elasticity, type ElasticityTargetId } from "@/lib/engine";
import { hh, inr } from "@/lib/format";
import type { Estimate } from "@/lib/types";
import { BreakEvenChart, CostBars, ElasticityChart, MixedChart } from "./Charts";

const TABS = [
  ["reco", "Recommendation"],
  ["cost", "Cost comparison"],
  ["elastic", "Elasticity"],
  ["breakeven", "Break-even"],
  ["mixed", "Mixed & hybrid"],
] as const;

type TabId = (typeof TABS)[number][0];

export function Results({ est, printable = false }: { est: Estimate; printable?: boolean }) {
  const [tab, setTab] = useState<TabId>("reco");
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    const id = TABS[next][0];
    setTab(id);
    tabRefs.current[id]?.focus();
  };
  const [target, setTarget] = useState<ElasticityTargetId>(est.elasticity.target.id as ElasticityTargetId);
  const el = useMemo(() => (target === est.elasticity.target.id ? est.elasticity : elasticity(est.workload, target)), [est, target]);
  const show = (t: TabId) => printable || tab === t;
  const r = est.recommendation;
  const tabProps = (id: TabId) =>
    printable
      ? {}
      : {
          role: "tabpanel" as const,
          id: `panel-${id}`,
          "aria-labelledby": `tab-${id}`,
        };

  return (
    <div className={printable ? "print-all" : "results"}>
      {!printable && (
        <div className="tabs no-print" role="tablist" aria-label="Estimate sections">
          {TABS.map(([id, label], idx) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              ref={(el) => { tabRefs.current[id] = el; }}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              className={"tab" + (tab === id ? " on" : "")}
              onClick={() => setTab(id)}
              onKeyDown={(e) => onTabKey(e, idx)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {show("reco") && (
        <div className="reveal" {...tabProps("reco")} style={{ display: "grid", gap: 14, marginBottom: printable ? 16 : 0 }}>
          <div className="reco">
            <div className="card"><span className="lbl">Service model</span><div className="big">{r.serviceModel}</div></div>
            <div className="card"><span className="lbl">Deployment model</span><div className="big">{r.deploymentModel}</div></div>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Why</h3>
            <ul className="reasons">
              {r.reasons.map((x) => (<li key={x.id}><b>{x.id}</b><span>{x.text}</span></li>))}
            </ul>
            <p className="muted" style={{ marginTop: 14, fontSize: 13 }}>Every rule is listed on the <Link className="arrowlink" href="/how-we-decide">How we decide</Link> page.</p>
          </div>
          <div className="grid g3">
            <div className="spec good"><div className="k">Recommended plan</div><div className="v">{inr(r.recommendedPlan.monthly)}<small> / month</small></div><div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{r.recommendedPlan.label}</div></div>
            <div className="spec"><div className="k">Cheapest option</div><div className="v">{inr(r.cheapest.total)}<small> / month</small></div><div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{r.cheapest.label}</div></div>
            <div className="spec"><div className="k">Peak vs average</div><div className="v">{est.summary.peakToAvg}x<small> {est.summary.peakRps} / {est.summary.avgRps} req/s</small></div></div>
          </div>
          {r.cheapest.id !== "iaas-ondemand" && r.recommendedPlan.monthly > r.cheapest.total && (
            <div className="callout warn">The cheapest line ({r.cheapest.label}) is not the recommended one. The recommendation follows your constraints first (OS control, campus data), then cost.</div>
          )}
        </div>
      )}

      {show("cost") && (
        <div className="reveal" {...tabProps("cost")} style={{ display: "grid", gap: 14, marginBottom: printable ? 16 : 0 }}>
          <div className="card"><h3 style={{ marginBottom: 16 }}>Monthly cost, 30-day month</h3><CostBars options={est.options} bestId={r.cheapest.id} /></div>
          <div className="grid g3">
            {est.options.map((o) => (
              <div key={o.id} className={"card optcard" + (o.id === r.cheapest.id ? " best" : "")}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <h3>{o.label}</h3>
                  <span className="pill ice">{o.serviceModel} · {o.deployment}</span>
                </div>
                <div className="total">
                  {inr(o.total)}
                  {o.id === r.cheapest.id && <span className="pill good" style={{ marginLeft: 8, verticalAlign: "middle", fontSize: 10 }}>Cheapest</span>}
                </div>
                <table className="t">
                  <tbody>
                    <tr><td>Compute</td><td className="num">{inr(o.compute)}</td></tr>
                    <tr><td>Storage</td><td className="num">{inr(o.storage)}</td></tr>
                    <tr><td>Transfer</td><td className="num">{inr(o.transfer)}</td></tr>
                  </tbody>
                </table>
                <p className="muted" style={{ fontSize: 12.5 }}>{o.detail}</p>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>VM size check (IaaS)</h3>
            <div className="table-scroll">
              <table className="t">
                <thead><tr><th>Size</th><th className="num">On-demand / month</th><th className="num">Reserved / month</th></tr></thead>
                <tbody>
                  {est.vmAlternatives.onDemand.map((a, i) => (
                    <tr key={a.size}><td>{a.size}</td><td className="num">{inr(a.total)}</td><td className="num">{inr(est.vmAlternatives.reserved[i].total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {show("elastic") && (
        <div className="reveal" {...tabProps("elastic")} style={{ display: "grid", gap: 14, marginBottom: printable ? 16 : 0 }}>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
              <h3>Instances needed per hour vs fixed for the peak</h3>
              <div className="seg no-print" role="group" aria-label="Simulate on">
                {(["small", "medium", "large", "paas"] as const).map((t) => (
                  <button key={t} type="button" aria-pressed={target === t} className={target === t ? "on" : ""} onClick={() => setTarget(t)}>{t === "paas" ? "PaaS" : t[0].toUpperCase() + t.slice(1)}</button>
                ))}
              </div>
            </div>
            <ElasticityChart e={el} />
            <div className="legend">
              <span><i className="c-compute" />Instances needed</span>
              <span><i style={{ background: "var(--amber)" }} />Fixed for peak</span>
              <span><i style={{ background: "var(--text)" }} />Actually serving (after 1h delay)</span>
              <span><i style={{ background: "var(--bad)" }} />SLA breach hour</span>
            </div>
          </div>
          <div className="grid g4">
            <div className="spec warn"><div className="k">Over-provisioning waste</div><div className="v">{el.wastePct}%</div></div>
            <div className="spec good"><div className="k">Saved by scaling</div><div className="v">{inr(el.savedPerMonth)}<small> / month</small></div></div>
            <div className={"spec " + (el.breachHours.length ? "bad" : "good")}><div className="k">SLA breach hours</div><div className="v">{el.breachHours.length}<small> / 24</small></div></div>
            <div className="spec"><div className="k">Peak instances</div><div className="v">{el.peakInstances}<small> {el.target.label}</small></div></div>
          </div>
          <div className="grid g2">
            <div className="card">
              <h3 style={{ marginBottom: 10 }}>Fixed vs elastic, per month</h3>
              <table className="t"><tbody>
                <tr><td>Fixed for peak ({el.peakInstances} x 24 h)</td><td className="num">{inr(el.fixedCostPerMonth)}</td></tr>
                <tr><td>Elastic (needed instance-hours)</td><td className="num">{inr(el.elasticCostPerMonth)}</td></tr>
                <tr><td><b>Saved</b></td><td className="num"><b>{inr(el.savedPerMonth)}</b></td></tr>
              </tbody></table>
              {el.breachHours.length > 0 ? (
                <div className="callout bad" style={{ marginTop: 14 }}>Breach hours: {el.breachHours.map(hh).join(", ")}. Traffic rose faster than new instances could arrive (1 hour delay). Keep a spare instance or scale on a forecast before these hours.</div>
              ) : (
                <div className="callout" style={{ marginTop: 14 }}>No SLA breach: traffic never rises into an hour the previous hour was not already sized for.</div>
              )}
            </div>
            <div className="card">
              <h3 style={{ marginBottom: 10 }}>Hour by hour</h3>
              <div className="feed">
                {el.rows.map((row, i) => {
                  const prev = i ? el.rows[i - 1].serving : row.serving;
                  const act = row.serving > prev ? `scale up ${prev}→${row.serving}` : row.serving < prev ? `scale down ${prev}→${row.serving}` : `hold ${row.serving}`;
                  return (
                    <div key={row.hour} className={row.breach ? "breach" : ""}>
                      <time>{hh(row.hour)}</time>
                      <span>{row.rps} req/s · {act}{row.breach ? ` · needs ${row.needed}` : ""}</span>
                      {row.breach ? <span className="pill bad">{row.overload ? "overload" : "breach"} {Math.round(row.utilisation * 100)}%</span> : <span className="pill">{Math.round(row.utilisation * 100)}%</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {show("breakeven") && (
        <div className="reveal" {...tabProps("breakeven")} style={{ display: "grid", gap: 14, marginBottom: printable ? 16 : 0 }}>
          <div className="card"><h3 style={{ marginBottom: 14 }}>When does on-premise become cheaper?</h3><BreakEvenChart b={est.breakEven} /></div>
          <div className="grid g4">
            {est.breakEven.crossovers.map((c) => (
              <div key={c.id} className={"spec " + (c.month ? "good" : "")}>
                <div className="k">vs {c.label}</div>
                <div className="v">{c.month ? `Month ${c.month}` : "Never"}<small>{c.month ? "" : ` in ${est.breakEven.horizon}m`}</small></div>
                <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>cloud {inr(c.monthly)} / month</div>
              </div>
            ))}
          </div>
          <div className="callout">{est.breakEven.servers} on-premise server(s) cost {inr(est.breakEven.onPremUpfront)} up front plus {inr(est.breakEven.onPremMonthly)} a month. {est.breakEven.firstMonth ? `The earliest crossover is month ${est.breakEven.firstMonth}.` : "At these prices on-premise never overtakes the cloud inside the chart."} The rate card spreads hardware over 36 months, so a crossover after month 36 means buying new hardware first.</div>
        </div>
      )}

      {show("mixed") && (
        <div className="reveal" {...tabProps("mixed")} style={{ display: "grid", gap: 14 }}>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
              <h3>Mixed plan: reserved base + on-demand peaks</h3>
              <span className="pill good">cheapest mix found automatically</span>
            </div>
            <MixedChart m={est.mixedPlan} />
            <div className="grid g4" style={{ marginTop: 16 }}>
              <div className="spec"><div className="k">Best mix</div><div className="v">{est.mixedPlan.reservedCount}<small> reserved {est.mixedPlan.size}</small></div></div>
              <div className="spec"><div className="k">Reserved part</div><div className="v">{inr(est.mixedPlan.reservedCost)}</div></div>
              <div className="spec"><div className="k">On-demand part</div><div className="v">{inr(est.mixedPlan.onDemandCost)}</div></div>
              <div className="spec good"><div className="k">Total / month</div><div className="v">{inr(est.mixedPlan.total)}</div></div>
            </div>
            <p className="muted" style={{ marginTop: 12, fontSize: 13.5 }}>Saves {inr(est.mixedPlan.savingVsOnDemand)} against pure on-demand and {inr(est.mixedPlan.savingVsReserved)} against pure reserved (storage and transfer included in all three).</p>
          </div>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
              <h3>Hybrid plan: campus servers + cloud burst</h3>
              <span className="pill amber">for data that stays on campus</span>
            </div>
            <div className="grid g4">
              <div className="spec"><div className="k">On-campus servers</div><div className="v">{est.hybridPlan.onPremServers}</div></div>
              <div className="spec"><div className="k">Own servers</div><div className="v">{inr(est.hybridPlan.onPremCost)}</div></div>
              <div className="spec"><div className="k">Burst ({est.hybridPlan.burstSize})</div><div className="v">{inr(est.hybridPlan.burstCost)}</div></div>
              <div className="spec good"><div className="k">Total / month</div><div className="v">{inr(est.hybridPlan.total)}</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
