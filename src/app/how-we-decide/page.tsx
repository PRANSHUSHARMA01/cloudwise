import { MODEL, RATES, SYSTEM } from "@/config/params";
import { RULES } from "@/lib/engine";
import { inr } from "@/lib/format";

export const metadata = { title: "How we decide" };

const ASSUMPTIONS: [string, string][] = [
  ["01", `SaaS price includes storage and transfer. A SaaS subscription of ₹${RATES.saas.pricePerUserMonth} per user per month is billed flat; storage and data-out are ${MODEL.saasIncludesStorageTransfer ? "inside that price" : "billed extra"}.`],
  ["02", `On-premise pays no cloud storage or transfer charge. You own the disks and the campus link, so the ₹${RATES.storagePerGbMonth}/GB and ₹${RATES.transferPerGb}/GB rates ${MODEL.onPremChargesStorageTransfer ? "do apply" : "do not apply"} to on-premise.`],
  ["03", "Scale-down is instant; only scale-up is delayed. Shrinking happens in the same hour; a new instance ordered in hour h serves traffic from hour h+1."],
  ["04", "Data-out GB is per month. The figure you enter is the transfer out for one 30-day month."],
  ["05", "The cost comparison uses the ideal hourly schedule; the simulator adds the delay. The five cost options assume each hour gets exactly the instances it needs, so the extra cost of the 1-hour scale-up lag shows up only in the elasticity simulation and its breach hours."],
];

export default function Page() {
  return (
    <div className="wrap" style={{ padding: "0 0 88px" }}>
      <header className="page-head">
        <span className="sec-num">/ Rules</span>
        <h1>How we decide</h1>
        <p>No hidden scoring. These are all the recommendation rules, the modelling assumptions, the formulas and the prices the app uses. Change a number in <span className="mono" style={{ fontSize: 14 }}>src/config/params.ts</span> and every screen follows.</p>
      </header>

      <div className="stack" style={{ gap: 44 }}>
        <section className="doc-section">
          <h3><span className="idx">01</span> Recommendation rules</h3>
          <div className="card flat" style={{ padding: 0, overflow: "hidden" }}>
            <div className="table-scroll">
              <table className="t">
                <thead><tr><th>Rule</th><th>When</th><th>Then</th><th>Why</th></tr></thead>
                <tbody>{RULES.map((r) => (<tr key={r.id}><td className="mono" style={{ color: "var(--amber)" }}>{r.id}</td><td>{r.when}</td><td><b>{r.then}</b></td><td className="muted">{r.why}</td></tr>))}</tbody>
              </table>
            </div>
          </div>
          <p className="muted" style={{ marginTop: 12, fontSize: 13.5 }}>Order: service-model rules are checked S1 → S2 → S3/S4 and the first match wins; then one deployment rule (D1 → D4) matches. “Bursty” means peak ÷ average traffic above {MODEL.burstRatio}.</p>
        </section>

        <section className="doc-section">
          <h3><span className="idx">02</span> Modelling assumptions</h3>
          <div className="card" style={{ padding: "6px 22px" }}>
            <ul className="assumption-list">
              {ASSUMPTIONS.map(([n, t]) => (
                <li key={n}><b>{n}</b><span>{t}</span></li>
              ))}
            </ul>
          </div>
          <p className="muted" style={{ marginTop: 12, fontSize: 13.5 }}>Each assumption is a named constant in <span className="mono">MODEL</span> inside the config file. Nothing else is assumed silently.</p>
        </section>

        <section className="doc-section">
          <h3><span className="idx">03</span> System parameters <span className="mono dim" style={{ fontSize: 13, fontWeight: 400, letterSpacing: 0 }}>src/config/params.ts</span></h3>
          <div className="grid g4">
            <div className="spec"><div className="k">Target utilisation</div><div className="v">{SYSTEM.targetUtilisation * 100}%</div></div>
            <div className="spec"><div className="k">Minimum instances</div><div className="v">{SYSTEM.minInstances}</div></div>
            <div className="spec"><div className="k">Scale-up delay</div><div className="v">{SYSTEM.scaleUpDelayHours} h</div></div>
            <div className="spec"><div className="k">Month</div><div className="v">{SYSTEM.daysPerMonth} d<small> · {SYSTEM.hoursPerMonth} h</small></div></div>
          </div>
          <pre style={{ marginTop: 14 }}>{`instances needed in an hour = max(${SYSTEM.minInstances}, ceil( requests_per_second / (capacity x ${SYSTEM.targetUtilisation}) ))`}</pre>
        </section>

        <section className="doc-section">
          <h3><span className="idx">04</span> ABES Cloud rate card <span className="mono dim" style={{ fontSize: 13, fontWeight: 400, letterSpacing: 0 }}>fictional · simulation only</span></h3>
          <div className="card flat" style={{ padding: 0, overflow: "hidden" }}>
            <div className="table-scroll">
              <table className="t">
                <thead><tr><th>Option</th><th className="num">Price</th><th className="num">Capacity</th></tr></thead>
                <tbody>
                  {Object.values(RATES.vm).map((v) => (<tr key={v.id}><td>IaaS {v.label} <span className="dim">({v.spec})</span></td><td className="num">₹{v.pricePerHour} / hour</td><td className="num">{v.capacity} req/s</td></tr>))}
                  <tr><td>Reserved IaaS (any size)</td><td className="num">{Math.round(RATES.reservedDiscount * 100)}% off, all {SYSTEM.hoursPerMonth} hours</td><td className="num">same as on-demand</td></tr>
                  <tr><td>PaaS app instance</td><td className="num">₹{RATES.paas.pricePerHour} / hour</td><td className="num">{RATES.paas.capacity} req/s</td></tr>
                  <tr><td>SaaS subscription</td><td className="num">₹{RATES.saas.pricePerUserMonth} / user / month</td><td className="num">unlimited</td></tr>
                  <tr><td>On-premise server (= VM Large)</td><td className="num">{inr(RATES.onPrem.oneTime)} over {RATES.onPrem.months} months + {inr(RATES.onPrem.monthlyUpkeep)} / month</td><td className="num">{RATES.onPrem.capacity} req/s</td></tr>
                  <tr><td>Storage</td><td className="num">₹{RATES.storagePerGbMonth} / GB-month</td><td className="num">–</td></tr>
                  <tr><td>Data transfer out</td><td className="num">₹{RATES.transferPerGb} / GB</td><td className="num">–</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="doc-section">
          <h3><span className="idx">05</span> How each number is worked out</h3>
          <div className="grid g2">
            {[
              ["IaaS on-demand", `Instances needed each hour x price x ${SYSTEM.daysPerMonth} days. All three VM sizes are tried and the cheapest is shown.`],
              ["IaaS reserved", `Instances needed at the peak hour, held for all ${SYSTEM.hoursPerMonth} hours at ${Math.round(RATES.reservedDiscount * 100)}% off. Cheapest size is shown.`],
              ["PaaS", `Same hourly method with ${RATES.paas.capacity} req/s instances at ₹${RATES.paas.pricePerHour} an hour.`],
              ["SaaS", `Users x ₹${RATES.saas.pricePerUserMonth}. Storage and transfer are ${MODEL.saasIncludesStorageTransfer ? "inside the subscription" : "billed extra"}.`],
              ["On-premise", `Servers for the peak hour (${RATES.onPrem.capacity} req/s each) x (${inr(RATES.onPrem.oneTime)} ÷ ${RATES.onPrem.months} + ${inr(RATES.onPrem.monthlyUpkeep)}). Cloud storage and transfer rates ${MODEL.onPremChargesStorageTransfer ? "apply" : "do not apply: you own the disks and the campus link"}.`],
              ["Storage and transfer", `Storage GB x ₹${RATES.storagePerGbMonth} and data-out GB x ₹${RATES.transferPerGb} per month, for IaaS and PaaS.`],
              ["Elasticity simulator", "Fixed = peak instances for all 24 hours. Elastic = instances needed each hour. Waste % = 1 − needed instance-hours ÷ fixed instance-hours. Saved = (fixed cost − elastic cost) x 30 days."],
              ["Scale-up delay and SLA breach", `Instances added in hour h serve from hour h+${SYSTEM.scaleUpDelayHours}; scale-down is instant. So in hour h you can use min(needed[h], needed[h−1]). If that is below what the hour needs, it is an SLA breach hour. Hour 0 starts warm.`],
              ["Break-even (bonus)", "Cumulative on-premise cost (purchase up front + upkeep each month) against each cloud option's cumulative cost; the first month on-premise is cheaper or equal is the break-even."],
              ["Mixed plan (bonus)", "For every VM size and every number N of reserved instances, cost = N x reserved price + on-demand instance-hours above N. The cheapest pair wins."],
            ].map(([t, d]) => (<div className="card" key={t}><h3 style={{ marginBottom: 8 }}>{t}</h3><p className="muted" style={{ fontSize: 14 }}>{d}</p></div>))}
          </div>
        </section>

        <section className="doc-section">
          <h3><span className="idx">06</span> API</h3>
          <div className="card">
            <p className="muted" style={{ fontSize: 14, marginBottom: 14 }}>
              Every screen is driven by the same REST API. <span className="mono" style={{ fontSize: 12.5 }}>POST /api/estimate</span> returns the full breakdown as JSON; bad values return 422 with a list of messages, invalid JSON returns 400.
            </p>
            <pre>{`curl -X POST $URL/api/estimate -H "Content-Type: application/json" -d '{
  "users": 800,
  "curve": [8,5,4,4,5,12,30,90,180,240,260,220,160,190,230,210,150,90,70,80,60,40,20,12],
  "storageGb": 200, "dataOutGb": 150,
  "needsOsControl": false, "dataOnCampus": false
}'`}</pre>
          </div>
        </section>
      </div>
    </div>
  );
}
