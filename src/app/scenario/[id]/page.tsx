import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { Results } from "@/components/Results";
import { DbNotConfigured, getScenario } from "@/lib/db";
import { inr } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let s;
  try {
    s = await getScenario(id);
  } catch (e) {
    if (!(e instanceof DbNotConfigured)) console.error("[scenario page] load failed:", e);
    return (
      <div className="wrap">
        <div className="state-page">
          <div>
            <span className="code">Scenario unavailable</span>
            <h1>Could not load this scenario</h1>
            <p>{e instanceof DbNotConfigured ? e.message : "The database could not be reached. Free databases wake up slowly, so try again in a few seconds."}</p>
            <div className="state-actions">
              <Link href="/advisor" className="btn primary">Open the advisor</Link>
              <Link href="/scenarios" className="btn">All scenarios</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!s) notFound();
  const w = s.workload;
  const flags = [
    w.needsOsControl ? "OS control" : "",
    w.dataOnCampus ? "Data on campus" : "",
    w.sharedWithIncubator ? "Shared with incubator" : "",
  ].filter(Boolean);
  return (
    <div className="wrap" style={{ padding: "34px 0 88px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div style={{ minWidth: 0 }}>
          <span className="pill ice mono">/scenario/{s.id}</span>
          <h1 style={{ fontSize: "clamp(32px, 4.6vw, 52px)", fontWeight: 400, letterSpacing: "-0.035em", marginTop: 14, overflowWrap: "anywhere" }}>{s.name}</h1>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <span className="pill">{w.users.toLocaleString("en-IN")} users</span>
            <span className="pill">{w.storageGb} GB storage</span>
            <span className="pill">{w.dataOutGb} GB out / mo</span>
            {flags.map((f) => <span className="pill amber" key={f}>{f}</span>)}
            <span className="pill">Saved {new Date(s.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
          </div>
        </div>
        <div className="no-print" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <PrintButton />
          <Link className="btn" href={`/compare?a=${s.id}`}>Compare with another</Link>
          <Link className="btn primary" href="/advisor">New scenario</Link>
        </div>
      </div>
      <p className="mono muted" style={{ fontSize: 12, marginBottom: 18, letterSpacing: "0.02em" }}>Recommended plan: {s.result.recommendation.recommendedPlan.label} · {inr(s.result.recommendation.recommendedPlan.monthly)} / month</p>
      <div className="screen-only"><Results est={s.result} /></div>
      <div className="print-only"><Results est={s.result} printable /></div>
    </div>
  );
}
