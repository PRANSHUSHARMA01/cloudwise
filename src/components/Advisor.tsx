"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { estimate, validateWorkload } from "@/lib/engine";
import { DEFAULT_WORKLOAD, TEMPLATES } from "@/lib/templates";
import type { Workload } from "@/lib/types";
import { ArrowRight, Spark } from "./Icons";
import { Results } from "./Results";

const toNum = (s: string) => (s.trim() === "" ? NaN : Number(s));

export function Advisor() {
  const router = useRouter();
  // numeric fields are kept as strings so the user can clear a box while typing
  const [users, setUsers] = useState(String(DEFAULT_WORKLOAD.users));
  const [storage, setStorage] = useState(String(DEFAULT_WORKLOAD.storageGb));
  const [dataOut, setDataOut] = useState(String(DEFAULT_WORKLOAD.dataOutGb));
  const [curve, setCurve] = useState<string[]>(DEFAULT_WORKLOAD.curve.map(String));
  const [os, setOs] = useState(false);
  const [campus, setCampus] = useState(false);
  const [shared, setShared] = useState(false);
  const [tpl, setTpl] = useState<string | null>("college_erp");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"" | "save" | "ai">("");
  const [toast, setToast] = useState<{ msg: string; bad?: boolean } | null>(null);

  const raw = { users: toNum(users), curve: curve.map(toNum), storageGb: toNum(storage), dataOutGb: toNum(dataOut), needsOsControl: os, dataOnCampus: campus, sharedWithIncubator: shared };
  const parsed = validateWorkload(raw);
  const est = useMemo(() => (parsed.ok ? estimate(parsed.value) : null), [JSON.stringify(raw)]); // eslint-disable-line react-hooks/exhaustive-deps
  const errs = parsed.ok ? [] : parsed.errors;
  const bad = (k: string) => errs.some((e) => e.startsWith(k));
  const say = (msg: string, isBad = false) => {
    setToast({ msg, bad: isBad });
    setTimeout(() => setToast(null), 4500);
  };

  const applyWorkload = (w: Partial<Workload>) => {
    if (w.users !== undefined) setUsers(String(w.users));
    if (w.storageGb !== undefined) setStorage(String(w.storageGb));
    if (w.dataOutGb !== undefined) setDataOut(String(w.dataOutGb));
    if (w.curve) setCurve(w.curve.map(String));
    if (w.needsOsControl !== undefined) setOs(w.needsOsControl);
    if (w.dataOnCampus !== undefined) setCampus(w.dataOnCampus);
    if (w.sharedWithIncubator !== undefined) setShared(w.sharedWithIncubator);
  };

  const pickTemplate = (id: string) => {
    setTpl(id);
    setCurve(TEMPLATES[id].curve.map(String));
    setUsers(String(TEMPLATES[id].users));
  };

  async function runAi() {
    setBusy("ai");
    try {
      const res = await fetch("/api/parse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const data = await res.json();
      if (!res.ok) return say(data.error ?? "Could not read that description.", true);
      applyWorkload(data.workload);
      setTpl(data.template);
      say(`Form filled (${data.source === "ai" ? "AI model" : "built-in parser"}). Check the values.`);
    } catch {
      say("Network problem. Try again.", true);
    } finally {
      setBusy("");
    }
  }

  async function save() {
    if (!parsed.ok) return say("Fix the highlighted fields first.", true);
    if (!name.trim()) return say("Give the scenario a name first.", true);
    setBusy("save");
    try {
      const res = await fetch("/api/scenarios", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, workload: parsed.value }) });
      const data = await res.json();
      if (!res.ok) return say(data.error ?? "Could not save.", true);
      router.push(data.url);
    } catch {
      say("Network problem. Try again.", true);
    } finally {
      setBusy("");
    }
  }

  const max = Math.max(1, ...curve.map((v) => (Number.isFinite(Number(v)) ? Number(v) : 0)));

  return (
    <div className="advisor">
      <aside className="card form-panel" aria-label="Workload form">
        <div className="form-head">
          <h3>Your workload</h3>
          <span className="pill good">Live results</span>
        </div>
        <p className="muted" style={{ fontSize: 13.5, marginBottom: 16 }}>
          Results update as you type. Nothing is saved until you ask.
        </p>

        <div className="field">
          <label htmlFor="ai">
            Describe it in plain English <span className="dim">(bonus)</span>
          </label>
          <textarea
            id="ai"
            className="input"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. A food delivery app for 5,000 users, 300 GB storage, 1 TB data out, data must stay on campus"
          />
          <button type="button" className="btn" onClick={runAi} disabled={busy === "ai" || text.trim().length < 5}>
            <Spark size={15} />
            {busy === "ai" ? "Reading…" : "Fill the form"}
          </button>
        </div>
        <hr className="rule" style={{ margin: "18px 0" }} />

        <div className="lbl" id="tpl-label" style={{ marginBottom: 8 }}>
          Traffic template
        </div>
        <div className="chips" role="group" aria-labelledby="tpl-label">
          {Object.entries(TEMPLATES).map(([id, t]) => (
            <button
              key={id}
              type="button"
              className={"chip" + (tpl === id ? " on" : "")}
              title={t.blurb}
              aria-pressed={tpl === id}
              onClick={() => pickTemplate(id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="field">
          <label htmlFor="users">Users</label>
          <input id="users" className={"input" + (bad("users") ? " err" : "")} inputMode="numeric" autoComplete="off" value={users} onChange={(e) => setUsers(e.target.value)} />
          {bad("users") && <span className="errmsg">{errs.find((e) => e.startsWith("users"))}</span>}
        </div>
        <div className="grid g2" style={{ gap: 12 }}>
          <div className="field">
            <label htmlFor="stor">Storage (GB)</label>
            <input id="stor" className={"input" + (bad("storageGb") ? " err" : "")} inputMode="decimal" autoComplete="off" value={storage} onChange={(e) => setStorage(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="out">Data out (GB / mo)</label>
            <input id="out" className={"input" + (bad("dataOutGb") ? " err" : "")} inputMode="decimal" autoComplete="off" value={dataOut} onChange={(e) => setDataOut(e.target.value)} />
          </div>
        </div>
        {(bad("storageGb") || bad("dataOutGb")) && (
          <p className="errmsg" style={{ marginTop: -8, marginBottom: 12 }}>
            Storage and data out must be numbers, 0 or more. {errs.find((e) => e.startsWith("storageGb") || e.startsWith("dataOutGb"))}
          </p>
        )}

        <div className="lbl" style={{ marginBottom: 6 }}>
          24-hour traffic (requests per second)
        </div>
        <div className="mini" aria-hidden>
          {curve.map((v, i) => (
            <i key={i} style={{ height: `${Math.max(4, ((Number(v) || 0) / max) * 100)}%` }} />
          ))}
        </div>
        <div className="curve">
          {curve.map((v, i) => (
            <div key={i}>
              <span>{String(i).padStart(2, "0")}h</span>
              <input
                className={"input" + (bad(`curve[${i}]`) ? " err" : "")}
                inputMode="decimal"
                autoComplete="off"
                aria-label={`Requests per second at hour ${i}`}
                value={v}
                onChange={(e) => {
                  const c = [...curve];
                  c[i] = e.target.value;
                  setCurve(c);
                  setTpl(null);
                }}
              />
            </div>
          ))}
        </div>
        {errs.some((e) => e.startsWith("curve")) && (
          <p className="errmsg" style={{ marginTop: 8 }}>
            Every hour needs a number from 0 up. {errs.find((e) => e.startsWith("curve"))}
          </p>
        )}

        <div style={{ marginTop: 18 }}>
          <label className="toggle">
            <span>
              <b>OS-level control needed</b>
              <small>Custom kernel, root access, own software stack</small>
            </span>
            <input type="checkbox" checked={os} onChange={(e) => setOs(e.target.checked)} />
            <span className="switch" aria-hidden="true" />
          </label>
          <label className="toggle">
            <span>
              <b>Data must stay on campus</b>
              <small>Policy or privacy rule</small>
            </span>
            <input type="checkbox" checked={campus} onChange={(e) => setCampus(e.target.checked)} />
            <span className="switch" aria-hidden="true" />
          </label>
          <label className="toggle">
            <span>
              <b>Shared with other incubator startups</b>
              <small>Extra: enables community cloud</small>
            </span>
            <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} />
            <span className="switch" aria-hidden="true" />
          </label>
        </div>

        <hr className="rule" style={{ margin: "18px 0" }} />
        <div className="field">
          <label htmlFor="nm">Save as scenario</label>
          <input id="nm" className="input" maxLength={80} autoComplete="off" placeholder="e.g. ERP, public cloud" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <button type="button" className="btn primary" onClick={save} disabled={busy === "save" || !parsed.ok}>
          {busy === "save" ? "Saving…" : "Save and get share link"} <ArrowRight size={15} />
        </button>
      </aside>

      <div>
        {est ? (
          <Results est={est} />
        ) : (
          <div className="card">
            <h3>Fix the form to see results</h3>
            <p className="muted" style={{ fontSize: 13.5, marginTop: 6, marginBottom: 14 }}>
              The engine needs valid values before it can estimate.
            </p>
            <ul className="reasons err-list">
              {errs.map((e) => (
                <li key={e}>
                  <b>!</b>
                  <span>{e}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {toast && (
        <div className={"toast" + (toast.bad ? " bad" : "")} role="status" aria-live="polite">
          {toast.msg}
        </div>
      )}
    </div>
  );
}
