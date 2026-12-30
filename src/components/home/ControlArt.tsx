"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { animate, stagger, svg as animeSvg } from "animejs";

type Kind = "rules" | "assume" | "rate";

type Loop = { revert: () => unknown };

function Node({
  x,
  y,
  kind = "brand",
  glyph,
  r = 10,
}: {
  x: number;
  y: number;
  kind?: "brand" | "blue";
  glyph?: string;
  r?: number;
}) {
  const stroke = kind === "brand" ? "#ff7a1a" : "#5a6bff";
  const fill = kind === "brand" ? "#ff9a5c" : "#97a1ff";
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="ca-node">
        <g className="ca-core">
          <circle r={r + 5} fill="none" stroke={stroke} strokeOpacity="0.22" strokeWidth="1" />
          <circle r={r} fill="#211e1c" stroke={stroke} strokeWidth="1.25" />
          {glyph ? (
            <text y="3.2" textAnchor="middle" fontSize="8.6" fontFamily="ui-monospace, monospace" fill={fill}>
              {glyph}
            </text>
          ) : (
            <circle r="2.4" fill={stroke} />
          )}
        </g>
      </g>
    </g>
  );
}

function Pill({ x, y, w, label, kind = "brand" }: { x: number; y: number; w: number; label: string; kind?: "brand" | "blue" }) {
  const stroke = kind === "brand" ? "#ff7a1a" : "#5a6bff";
  const fill = kind === "brand" ? "#251a13" : "#14151f";
  const color = kind === "brand" ? "#ffb27e" : "#a9b1ff";
  return (
    <g className="ca-float">
      <rect x={x} y={y} width={w} height="22" rx="6" fill={fill} stroke={stroke} strokeWidth="1.1" />
      <text x={x + w / 2} y={y + 14.4} textAnchor="middle" fontSize="9.4" fontFamily="ui-monospace, monospace" letterSpacing="0.04em" fill={color}>
        {label}
      </text>
    </g>
  );
}

function RulesArt() {
  // Concentric "rule" rings around an off-canvas origin at the bottom-right.
  return (
    <>
      <g fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="1.05">
        {[26, 56, 90, 128, 172, 220].map((r) => (
          <circle key={r} className="ca-draw" cx="272" cy="132" r={r} />
        ))}
        {[
          [52, 22, 0],
          [92, 32, -8],
          [140, 44, 14],
        ].map(([rx, ry, rot], i) => (
          <ellipse key={i} className="ca-draw" cx="272" cy="132" rx={rx} ry={ry} transform={`rotate(${rot} 272 132)`} />
        ))}
      </g>
      <g fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="1" strokeDasharray="3 4" className="ca-dash">
        <path className="ca-draw" d="M272 132 L170 44" />
        <path className="ca-draw" d="M272 132 L100 140" />
        <path className="ca-draw" d="M272 132 L48 88" />
        <path className="ca-draw" d="M272 132 L214 34" />
      </g>
      <g fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1" strokeDasharray="2 5">
        <ellipse className="ca-draw" cx="272" cy="132" rx="196" ry="70" transform="rotate(-24 272 132)" />
      </g>
      <Node x={216} y={70} kind="brand" glyph="S4" r={11} />
      <Node x={152} y={128} kind="blue" glyph="D4" r={11} />
      <Node x={106} y={64} kind="brand" />
      <Node x={208} y={30} kind="blue" />
      <Node x={60} y={110} kind="brand" />
      <Pill x={130} y={18} w={60} label="first match" />
      <Pill x={8} y={150} w={58} label="S1 → S5" kind="blue" />
    </>
  );
}

function AssumeArt() {
  return (
    <>
      <g fill="none" stroke="rgba(255,255,255,.24)" strokeWidth="1.05">
        <path className="ca-draw" d="M-20 170 C 60 70, 150 240, 322 92" />
        <path className="ca-draw" d="M-20 208 C 70 120, 170 262, 322 144" />
        <path className="ca-draw" d="M20 262 C 90 176, 190 276, 332 190" />
        <path className="ca-draw" d="M-10 128 C 60 40, 160 196, 322 58" />
        <path className="ca-draw" d="M-20 92 C 60 16, 180 150, 322 26" />
      </g>
      <g fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="1" strokeDasharray="2 5">
        <path className="ca-draw" d="M88 152 L150 186 L218 142 L272 114" />
        <path className="ca-draw" d="M62 104 L122 106 L190 92" />
        <path className="ca-draw" d="M30 222 C 120 236, 200 232, 290 250" />
      </g>
      <Node x={88} y={152} glyph="%" r={11} />
      <Node x={150} y={186} glyph="%" r={11} />
      <Node x={218} y={142} glyph="%" r={11} />
      <Node x={122} y={106} glyph="%" r={11} />
      <Node x={190} y={92} glyph="%" r={11} />
      <Node x={272} y={114} kind="blue" />
      <Node x={56} y={204} kind="blue" />
      <Node x={254} y={214} kind="brand" />
    </>
  );
}

function RateArt() {
  return (
    <>
      <g fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.05">
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            className="ca-draw"
            d={`M${-40 + i * 34} 196 C ${20 + i * 38} 116, ${74 + i * 38} 116, ${112 + i * 38} 196 C ${140 + i * 38} 250, ${180 + i * 38} 262, ${220 + i * 38} 250`}
          />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={`h${i}`}
            className="ca-draw"
            d={`M-20 ${200 + i * 21} C 70 ${184 + i * 21}, 160 ${160 + i * 24}, 400 ${218 + i * 14}`}
          />
        ))}
      </g>
      <g fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="1" strokeDasharray="3 5">
        <path className="ca-draw" d="M0 152 L376 152" />
        <path className="ca-draw" d="M0 258 L376 258" />
      </g>
      <Node x={110} y={150} r={9} glyph="₹" />
      <Node x={236} y={146} r={9} glyph="₹" />
      <Node x={150} y={212} r={9} glyph="₹" />
      <Node x={170} y={128} kind="blue" />
      <Node x={290} y={188} kind="blue" />
      <Node x={260} y={230} kind="brand" />
      <Node x={48} y={198} kind="blue" />
      <Pill x={236} y={20} w={116} label="₹6/hr · 150 req/s" />
      <Pill x={22} y={272} w={70} label="40% off" kind="blue" />
      <Pill x={258} y={274} w={84} label="₹2.4L · 36 mo" />
    </>
  );
}

const VIEWBOX: Record<Kind, string> = {
  rules: "0 0 320 184",
  assume: "0 0 303 270",
  rate: "0 0 376 318",
};

/**
 * Animated line-art cards (Rules / Assumptions / Rate card).
 * anime.js draws every stroke when the card scrolls into view, bobs the nodes
 * in a staggered loop, and pops a burst on pointer-enter; GSAP quickTo adds a
 * gentle cursor parallax. All loops are reverted on unmount; reduced motion
 * skips everything and leaves the static art.
 */
export function ControlArt({ kind }: { kind: Kind }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const card = el.closest<HTMLElement>(".control-card");
    const ac = new AbortController();
    const loops: Loop[] = [];
    let burst: Loop | null = null;
    let io: IntersectionObserver | null = null;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;
      const drawn = animeSvg.createDrawable(el.querySelectorAll<SVGGeometryElement>(".ca-draw"));
      if (drawn.length) {
        animate(drawn, { draw: ["0 0", "0 1"], duration: 1500, delay: stagger(34), ease: "inOutQuad" });
      }
      const floats = el.querySelectorAll<SVGGElement>(".ca-float");
      if (floats.length) {
        loops.push(
          animate(floats, {
            translateY: [-3.5, 3.5],
            alternate: true,
            loop: true,
            duration: 2200,
            delay: stagger(260),
            ease: "inOutSine",
          }) as unknown as Loop
        );
      }
      const nodes = el.querySelectorAll<SVGGElement>(".ca-node");
      if (nodes.length) {
        loops.push(
          animate(nodes, {
            translateY: [-2.5, 2.5],
            alternate: true,
            loop: true,
            duration: 1700,
            delay: stagger(170),
            ease: "inOutSine",
          }) as unknown as Loop
        );
      }
    };

    io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start();
          io?.disconnect();
          io = null;
        }
      },
      { rootMargin: "0px 0px 140px 0px", threshold: 0.01 }
    );
    io.observe(el);

    if (card && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const qx = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
      const qy = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
      card.addEventListener(
        "pointermove",
        (e) => {
          const r = card.getBoundingClientRect();
          qx(((e.clientX - r.left) / r.width - 0.5) * 14);
          qy(((e.clientY - r.top) / r.height - 0.5) * 10);
        },
        { signal: ac.signal }
      );
      card.addEventListener(
        "pointerleave",
        () => {
          qx(0);
          qy(0);
        },
        { signal: ac.signal }
      );
      card.addEventListener(
        "pointerenter",
        () => {
          const cores = el.querySelectorAll<SVGGElement>(".ca-core");
          if (!cores.length) return;
          burst?.revert();
          burst = animate(cores, {
            scale: [1, 1.32, 1],
            duration: 900,
            delay: stagger(42),
            ease: "inOutQuad",
          }) as unknown as Loop;
        },
        { signal: ac.signal }
      );
    }

    return () => {
      ac.abort();
      io?.disconnect();
      loops.forEach((l) => l.revert());
      burst?.revert();
      gsap.killTweensOf(el);
    };
  }, [kind]);

  return (
    <svg ref={ref} className={`control-art ca-art ca-${kind}`} viewBox={VIEWBOX[kind]} aria-hidden="true" focusable="false">
      {kind === "rules" ? <RulesArt /> : kind === "assume" ? <AssumeArt /> : <RateArt />}
    </svg>
  );
}
