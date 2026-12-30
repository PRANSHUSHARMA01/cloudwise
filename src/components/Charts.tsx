import { hh, inr } from "@/lib/format";
import type { BreakEven, CostOption, ElasticityResult, MixedPlan } from "@/lib/types";

const W = 760;

/** Instances needed each hour vs fixed provisioning for the peak. Breach hours are shaded red. */
export function ElasticityChart({ e }: { e: ElasticityResult }) {
  const H = 300, L = 40, R = 12, T = 16, B = 34;
  const max = Math.max(e.peakInstances, 1);
  const top = Math.ceil(max * 1.15);
  const bw = (W - L - R) / 24;
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const x = (h: number) => L + h * bw;
  const ticks = Array.from({ length: Math.min(top, 5) + 1 }, (_, i) => Math.round((top / Math.min(top, 5)) * i));
  const step = e.rows.map((r, h) => `${h === 0 ? "M" : "L"}${x(h)},${y(r.serving)} L${x(h + 1)},${y(r.serving)}`).join(" ");
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Instances needed each hour against fixed provisioning for the peak">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line)" />
          <text x={L - 8} y={y(t) + 3} textAnchor="end">{t}</text>
        </g>
      ))}
      {e.rows.map((r) => (
        <g key={r.hour}>
          {r.breach && <rect x={x(r.hour)} y={T} width={bw} height={H - T - B} fill="rgba(255,93,108,.14)" />}
          <rect x={x(r.hour) + 3} y={y(r.needed)} width={bw - 6} height={y(0) - y(r.needed)} rx={3} fill="url(#gNeed)">
            <title>{`${hh(r.hour)} · ${r.rps} req/s · needed ${r.needed} · serving ${r.serving}${r.breach ? " · SLA breach" : ""}`}</title>
          </rect>
          {r.breach && <circle cx={x(r.hour) + bw / 2} cy={T + 8} r={4} fill="var(--bad)" />}
          {r.hour % 3 === 0 && <text x={x(r.hour) + bw / 2} y={H - 12} textAnchor="middle">{hh(r.hour)}</text>}
        </g>
      ))}
      <line x1={L} x2={W - R} y1={y(e.peakInstances)} y2={y(e.peakInstances)} stroke="var(--amber)" strokeWidth={2} strokeDasharray="6 5" />
      <text x={W - R} y={y(e.peakInstances) - 6} textAnchor="end" style={{ fill: "var(--amber)" }}>fixed for peak · {e.peakInstances}</text>
      <path d={step} fill="none" stroke="var(--text)" strokeWidth={1.6} opacity={0.9} />
      <defs>
        <linearGradient id="gNeed" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--ice)" />
          <stop offset="1" stopColor="var(--ice2)" stopOpacity=".55" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Stacked compute / storage / transfer bars, one row per option. */
export function CostBars({ options, bestId }: { options: CostOption[]; bestId: string }) {
  const max = Math.max(...options.map((o) => o.total), 1);
  return (
    <div>
      <div className="bars">
        {options.map((o) => (
          <div className="brow" key={o.id}>
            <span style={{ color: o.id === bestId ? "var(--good)" : undefined }}>{o.label}</span>
            <div className="bar" title={`${o.label}: compute ${inr(o.compute)}, storage ${inr(o.storage)}, transfer ${inr(o.transfer)}`}>
              <i className="c-compute" style={{ width: `${(o.compute / max) * 100}%` }} />
              <i className="c-storage" style={{ width: `${(o.storage / max) * 100}%` }} />
              <i className="c-transfer" style={{ width: `${(o.transfer / max) * 100}%` }} />
            </div>
            <span className="mono" style={{ textAlign: "right" }}>{inr(o.total)}</span>
          </div>
        ))}
      </div>
      <div className="legend">
        <span><i className="c-compute" />Compute</span>
        <span><i className="c-storage" />Storage</span>
        <span><i className="c-transfer" />Data transfer</span>
      </div>
    </div>
  );
}

const COLORS: Record<string, string> = { onPrem: "var(--amber)", "iaas-ondemand": "var(--ice)", "iaas-reserved": "var(--good)", paas: "var(--violet)", mixed: "var(--text)" };

/** Cumulative cost of on-premise vs each cloud option. */
export function BreakEvenChart({ b }: { b: BreakEven }) {
  const H = 300, L = 62, R = 14, T = 14, B = 34;
  const ids = ["onPrem", ...b.crossovers.map((c) => c.id)];
  const max = Math.max(...b.series.map((r) => Math.max(...ids.map((i) => r[i] as number))), 1);
  const x = (m: number) => L + (m / b.horizon) * (W - L - R);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const lakh = (v: number) => (v >= 1e7 ? `${(v / 1e7).toFixed(1)}Cr` : v >= 1e5 ? `${(v / 1e5).toFixed(1)}L` : `${Math.round(v / 1000)}k`);
  return (
    <div>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Cumulative cost over time: on-premise versus cloud">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={W - R} y1={y(max * f)} y2={y(max * f)} stroke="var(--line)" />
            <text x={L - 8} y={y(max * f) + 3} textAnchor="end">₹{lakh(max * f)}</text>
          </g>
        ))}
        {[0, 12, 24, 36, 48, 60].filter((m) => m <= b.horizon).map((m) => (
          <text key={m} x={x(m)} y={H - 12} textAnchor="middle">{m}m</text>
        ))}
        <line x1={x(36)} x2={x(36)} y1={T} y2={H - B} stroke="var(--line2)" strokeDasharray="3 4" />
        <text x={x(36) + 4} y={T + 10}>hardware life 36m</text>
        {ids.map((id) => (
          <path key={id} d={b.series.map((r, i) => `${i ? "L" : "M"}${x(r.month)},${y(r[id] as number)}`).join(" ")} fill="none" stroke={COLORS[id]} strokeWidth={id === "onPrem" ? 2.6 : 1.8} />
        ))}
        {b.crossovers.filter((c) => c.month !== null).map((c) => (
          <g key={c.id}>
            <circle cx={x(c.month!)} cy={y(c.monthly * c.month!)} r={5} fill={COLORS[c.id]} stroke="var(--bg)" strokeWidth={2} />
          </g>
        ))}
      </svg>
      <div className="legend">
        {ids.map((id) => (
          <span key={id}><i style={{ background: COLORS[id] }} />{id === "onPrem" ? "On-premise" : b.crossovers.find((c) => c.id === id)!.label}</span>
        ))}
      </div>
    </div>
  );
}

/** Monthly compute cost for each possible number of reserved instances. */
export function MixedChart({ m }: { m: MixedPlan }) {
  const H = 220, L = 62, R = 14, T = 16, B = 40;
  const max = Math.max(...m.sweep.map((s) => s.total), 1);
  const min = Math.min(...m.sweep.map((s) => s.total));
  const n = Math.max(m.sweep.length - 1, 1);
  const x = (i: number) => L + (i / n) * (W - L - R);
  const y = (v: number) => T + (H - T - B) * (1 - (v - min * 0.9) / (max - min * 0.9 || 1));
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Cost for each number of reserved instances">
      <line x1={L} x2={W - R} y1={y(max)} y2={y(max)} stroke="var(--line)" />
      <line x1={L} x2={W - R} y1={y(min)} y2={y(min)} stroke="var(--line)" />
      <path d={m.sweep.map((s, i) => `${i ? "L" : "M"}${x(i)},${y(s.total)}`).join(" ")} fill="none" stroke="var(--ice)" strokeWidth={2} />
      {m.sweep.map((s, i) => (
        <circle key={i} cx={x(i)} cy={y(s.total)} r={s.reserved === m.reservedCount ? 6 : 2.5} fill={s.reserved === m.reservedCount ? "var(--good)" : "var(--ice)"}>
          <title>{`${s.reserved} reserved → ${inr(s.total)}`}</title>
        </circle>
      ))}
      <text x={L} y={H - 8}>0 reserved (all on-demand)</text>
      <text x={W - R} y={H - 8} textAnchor="end">all reserved for peak</text>
      <text x={L - 8} y={y(max) + 3} textAnchor="end">{inr(max)}</text>
      <text x={L - 8} y={y(min) + 3} textAnchor="end">{inr(min)}</text>
    </svg>
  );
}
