import Link from "next/link";
import { ArrowRight } from "@/components/Icons";
import { DbNotConfigured, listScenarios } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Scenarios" };

export default async function Page() {
  let rows: Awaited<ReturnType<typeof listScenarios>> = [];
  let error = "";
  try {
    rows = await listScenarios();
  } catch (e) {
    error = e instanceof DbNotConfigured ? e.message : "The database could not be reached. Free databases wake up slowly, so try again in a few seconds.";
  }
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="sec-num">/ Saved</span>
        <h1>Saved scenarios</h1>
        <p>Each one has its own link. Open any scenario, or pick two on the Compare page to see them side by side.</p>
      </header>
      <div className="stack" style={{ paddingBottom: 88 }}>
        {error && (
          <div className="card empty-panel">
            <span className="pill bad">Database</span>
            <h3 style={{ marginTop: 12 }}>Saved scenarios are unavailable</h3>
            <p>{error}</p>
            <p className="muted" style={{ fontSize: 13, marginTop: -8 }}>The advisor still works without a database. Results just cannot be saved until DATABASE_URL is set.</p>
            <Link href="/advisor" className="btn primary">Open the advisor <ArrowRight size={15} /></Link>
          </div>
        )}
        {!error && rows.length === 0 && (
          <div className="card empty-panel">
            <span className="pill flame">01 / Start here</span>
            <h3 style={{ marginTop: 12 }}>Nothing saved yet</h3>
            <p>Run the advisor, tune the workload until the numbers look right, then press “Save and get share link”.</p>
            <Link href="/advisor" className="btn primary">Open the advisor <ArrowRight size={15} /></Link>
          </div>
        )}
        {!error && rows.length > 0 && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span className="mono dim" style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase" }}>{rows.length} saved {rows.length === 1 ? "scenario" : "scenarios"}</span>
              <Link href="/compare" className="btn">Compare two <ArrowRight size={15} /></Link>
            </div>
            <div className="grid g3">
              {rows.map((r) => (
                <Link key={r.id} href={`/scenario/${r.id}`} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span className="pill mono">{r.id}</span>
                    <span className="dim mono" style={{ fontSize: 11 }}>{new Date(r.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                  </div>
                  <h3 style={{ fontSize: 20, fontWeight: 450, letterSpacing: "-0.02em" }}>{r.name}</h3>
                  <p className="dim" style={{ fontSize: 12.5 }}>{new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                  <span className="arrowlink" style={{ marginTop: 4 }}>Open scenario</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
