import Link from "next/link";
import { ElasticityChart } from "@/components/Charts";
import { ArrowRight } from "@/components/Icons";
import { DbNotConfigured, getScenario, listScenarios, type SavedScenario } from "@/lib/db";
import { inr } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compare" };

const delta = (a: number, b: number) => {
  const d = b - a;
  if (Math.abs(d) < 0.005) return <span className="dim">same</span>;
  return <span style={{ color: d < 0 ? "var(--good)" : "var(--amber)" }}>{d > 0 ? "+" : "−"}{inr(Math.abs(d))}</span>;
};

export default async function Page({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const { a, b } = await searchParams;
  let list: Awaited<ReturnType<typeof listScenarios>> = [];
  let A: SavedScenario | null = null, B: SavedScenario | null = null;
  let error = "";
  try {
    list = await listScenarios();
    if (a) A = await getScenario(a);
    if (b) B = await getScenario(b);
  } catch (e) {
    error = e instanceof DbNotConfigured ? e.message : "The database could not be reached. Try again in a few seconds.";
  }
  const missing = [a && !A ? a : "", b && !B ? b : ""].filter(Boolean);

  return (
    <div className="wrap">
      <header className="page-head">
        <span className="sec-num">/ Compare</span>
        <h1>Side by side</h1>
        <p>Choose any two saved scenarios. Every cost line, recommendation, elasticity curve and SLA breach count for one against the other.</p>
      </header>
      <div className="stack" style={{ paddingBottom: 88 }}>
        {error && (
          <div className="card empty-panel">
            <span className="pill bad">Database</span>
            <h3 style={{ marginTop: 12 }}>Saved scenarios are unavailable</h3>
            <p>{error}</p>
            <Link href="/advisor" className="btn primary">Open the advisor <ArrowRight size={15} /></Link>
          </div>
        )}
        {!error && (
          <form className="card flat" method="get" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" }}>
            {(["a", "b"] as const).map((k) => (
              <div className="field" style={{ margin: 0, flex: "1 1 220px" }} key={k}>
                <label htmlFor={k}>Scenario {k.toUpperCase()}</label>
                <select id={k} name={k} className="input" defaultValue={k === "a" ? a : b}>
                  <option value="">Choose…</option>
                  {list.map((s) => (<option key={s.id} value={s.id}>{s.name} · {s.id}</option>))}
                </select>
              </div>
            ))}
            <button className="btn primary" type="submit">Compare</button>
          </form>
        )}
        {missing.length > 0 && <div className="callout bad">No scenario found for: {missing.join(", ")}.</div>}
        {!error && list.length < 2 && (
          <div className="card empty-panel">
            <span className="pill flame">Need two</span>
            <h3 style={{ marginTop: 12 }}>Save at least two scenarios first</h3>
            <p>{list.length === 0 ? "You have no saved scenarios yet." : "You have one saved scenario. Make a second one with a different workload to compare them here."} Run the advisor, give the scenario a name and press “Save and get share link”.</p>
            <Link href="/advisor" className="btn primary">Make a scenario <ArrowRight size={15} /></Link>
          </div>
        )}
        {missing.length > 0 && list.length === 0 && (
          <div className="card empty-panel">
            <h3>No saved scenarios yet</h3>
            <p>Run the advisor, give the scenario a name and press “Save and get share link”.</p>
            <Link href="/advisor" className="btn primary">Make a scenario <ArrowRight size={15} /></Link>
          </div>
        )}

        {A && B && (
          <div className="stack">
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Monthly cost, 30-day month</h3>
              <div className="table-scroll">
                <table className="t">
                  <thead><tr><th>Monthly cost</th><th className="num"><Link href={`/scenario/${A.id}`} style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>{A.name}</Link></th><th className="num"><Link href={`/scenario/${B.id}`} style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>{B.name}</Link></th><th className="num">B − A</th></tr></thead>
                  <tbody>
                    {A.result.options.map((o, i) => {
                      const p = B!.result.options[i];
                      return (<tr key={o.id}><td>{o.label}</td><td className="num">{inr(o.total)}</td><td className="num">{inr(p.total)}</td><td className="num">{delta(o.total, p.total)}</td></tr>);
                    })}
                    <tr><td><b>Mixed plan</b></td><td className="num">{inr(A.result.mixedPlan.total)}</td><td className="num">{inr(B.result.mixedPlan.total)}</td><td className="num">{delta(A.result.mixedPlan.total, B.result.mixedPlan.total)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="grid g2">
              {[A, B].map((s, i) => (
                <div className="card" key={`${s.id}-${i}`}>
                  <h3 style={{ marginBottom: 12, fontSize: 20, fontWeight: 450, letterSpacing: "-0.02em" }}>{s.name}</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                    <span className="pill ice">{s.result.recommendation.serviceModel}</span>
                    <span className="pill amber">{s.result.recommendation.deploymentModel}</span>
                    <span className="pill">{s.workload.users.toLocaleString("en-IN")} users</span>
                    <span className="pill good">{inr(s.result.recommendation.recommendedPlan.monthly)} / mo</span>
                  </div>
                  <div className="chart-frame" style={{ padding: "10px 8px 2px", marginBottom: 8 }}>
                    <ElasticityChart e={s.result.elasticity} />
                  </div>
                  <table className="t"><tbody>
                    <tr><td>Waste if fixed for peak</td><td className="num">{s.result.elasticity.wastePct}%</td></tr>
                    <tr><td>Saved by scaling</td><td className="num">{inr(s.result.elasticity.savedPerMonth)}</td></tr>
                    <tr><td>SLA breach hours</td><td className="num">{s.result.elasticity.breachHours.length}</td></tr>
                    <tr><td>Recommended plan</td><td className="num">{s.result.recommendation.recommendedPlan.label}</td></tr>
                  </tbody></table>
                  <Link href={`/scenario/${s.id}`} className="arrowlink" style={{ marginTop: 14 }}>Open scenario</Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
