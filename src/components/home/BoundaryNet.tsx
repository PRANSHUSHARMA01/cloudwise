/**
 * Boundary network for the "Rules and control" band.
 *
 * Mirrors agentmail's looping boundary arcs: concentric elliptical boundaries
 * whose nodes are <use> instances of a few glyph symbols. Each node pulses with
 * its own CSS animation (ring duration 6–18.4 s, linear infinite, negative
 * delays stepping −400 ms) so a highlight travels along every boundary.
 * Pure server markup + CSS keyframes (`bn-pulse`), so it is visible by default
 * and stops cleanly under `prefers-reduced-motion`.
 */

const CX = 1488;
const CY = 700;
const RY = 0.84;

const RINGS = [
  { r: 1000, dur: 18400 },
  { r: 928, dur: 13600 },
  { r: 856, dur: 12800 },
  { r: 786, dur: 11200 },
  { r: 718, dur: 10400 },
  { r: 652, dur: 9600 },
  { r: 588, dur: 9200 },
  { r: 524, dur: 8800 },
  { r: 462, dur: 8400 },
  { r: 400, dur: 7600 },
  { r: 338, dur: 6800 },
  { r: 278, dur: 6000 },
  { r: 218, dur: 5200 },
];

type BnNode = {
  key: string;
  ring: number;
  x: number;
  y: number;
  kind: "brand" | "blue" | "plain";
  dur: number;
  delay: number;
};

const NODES: BnNode[] = [];
const ARCS: { r: number; dur: number }[] = [];

RINGS.forEach((ring, ri) => {
  const stepDeg = (58 / ring.r) * (180 / Math.PI); // ≈58px along the arc
  let visible = 0;
  for (let deg = 138; deg <= 304; deg += stepDeg) {
    const rad = (deg * Math.PI) / 180;
    const x = CX + ring.r * Math.cos(rad);
    const y = CY + ring.r * Math.sin(rad) * RY;
    if (x < 352 || x > 1434 || y < 16 || y > 740) continue;
    const i = visible++;
    const pick = (i * 5 + ri * 7) % 11;
    const kind: BnNode["kind"] = pick === 0 || pick === 6 ? "brand" : pick === 3 ? "blue" : "plain";
    NODES.push({
      key: `${ri}-${i}`,
      ring: ri,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      kind,
      dur: ring.dur,
      delay: (i * 400 + ri * 300) % ring.dur,
    });
  }
  if (visible > 0) ARCS.push({ r: ring.r, dur: ring.dur });
});

export function BoundaryNet() {
  return (
    <svg className="orbit-svg" viewBox="0 0 1440 748" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bn-stroke" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.02" />
          <stop offset="0.42" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.09" />
        </linearGradient>

        <g id="bn-plain">
          <circle r="8.6" fill="#1a1817" stroke="rgba(255,255,255,.3)" strokeWidth="1.1" />
          <circle r="2" fill="rgba(255,255,255,.38)" />
        </g>
        <g id="bn-brand">
          <circle r="10.4" fill="#1b1715" stroke="#ff7a1a" strokeWidth="1.4" />
          <text y="3.4" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace" fill="#ff9a5c">
            ₹
          </text>
        </g>
        <g id="bn-blue">
          <circle r="10.4" fill="#15161e" stroke="#5a6bff" strokeWidth="1.4" />
          <text y="3.4" textAnchor="middle" fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace" fill="#97a1ff">
            %
          </text>
        </g>

        <radialGradient id="bn-glow" cx="0.74" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#ff6600" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#383dd9" stopOpacity="0.08" />
          <stop offset="1" stopColor="#111010" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="1440" height="748" fill="url(#bn-glow)" />

      <g fill="none" stroke="url(#bn-stroke)" strokeWidth="1.1">
        {ARCS.map((a) => (
          <ellipse key={a.r} className="bn-arc" cx={CX} cy={CY} rx={a.r} ry={a.r * RY} />
        ))}
      </g>

      <g>
        {NODES.map((n) => (
          <use
            key={n.key}
            href={n.kind === "brand" ? "#bn-brand" : n.kind === "blue" ? "#bn-blue" : "#bn-plain"}
            x={n.x}
            y={n.y}
            className={"bn-node bn-" + n.kind}
            style={{ animationDuration: `${n.dur}ms`, animationDelay: `-${n.delay}ms` }}
          />
        ))}
      </g>
    </svg>
  );
}
