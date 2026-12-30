import Link from "next/link";
import { ApiTabs } from "@/components/home/ApiTabs";
import { BoundaryNet } from "@/components/home/BoundaryNet";
import { Collateral } from "@/components/home/Collateral";
import { ControlArt } from "@/components/home/ControlArt";
import { FeaturesTabs } from "@/components/home/FeaturesTabs";
import { HomeMotion } from "@/components/home/HomeMotion";
import { ProductAccordion } from "@/components/home/ProductAccordion";
import { PromptCard } from "@/components/home/PromptCard";
import { WordReveal } from "@/components/home/WordReveal";
import { ArrowRight, ChartIcon, Cloud, Layers, Server, Shield, Sliders } from "@/components/Icons";
import { RATES, SYSTEM } from "@/config/params";
import { estimate } from "@/lib/engine";
import { inr } from "@/lib/format";
import { DEFAULT_WORKLOAD } from "@/lib/templates";

const RATE_MODELS = [
  { name: "IaaS on-demand", sub: `₹${RATES.vm.small.pricePerHour}–${RATES.vm.large.pricePerHour} / hr`, Icon: Server },
  { name: "IaaS reserved", sub: `${Math.round(RATES.reservedDiscount * 100)}% off · 720 h`, Icon: Layers },
  { name: "PaaS", sub: `₹${RATES.paas.pricePerHour} / hr · ${RATES.paas.capacity} req/s`, Icon: Cloud },
  { name: "SaaS", sub: `₹${RATES.saas.pricePerUserMonth} / user / mo`, Icon: Sliders },
  { name: "On-premise", sub: `${inr(RATES.onPrem.oneTime)} · ${RATES.onPrem.months} mo`, Icon: Shield },
];

/**
 * Hero coordinate nodes. Side nodes are anchored to the left / right edge of
 * the stage (not to fixed percentages) so their labels never collide with the
 * console at any viewport width. `HomeMotion` rewrites the labels every 1.8 s.
 */
const HERO_NODES = [
  { side: "left", offset: 3, y: 42, label: "{0.2, 0.6}" },
  { side: "left", offset: 13, y: 63.5, label: "{-0.3, 0.2}" },
  { side: "left", offset: 6.5, y: 84.5, label: "{0.1, 0.4}" },
  { side: "right", offset: 3.5, y: 44, label: "{0.3, -0.2}" },
  { side: "right", offset: 12, y: 65, label: "{0.4, 0.2}" },
  { side: "right", offset: 5, y: 86, label: "{-0.2, -0.3}" },
  { side: "center", offset: 0, y: 95.5, label: "{0.0, 0.7}" },
] as const;

const DOME_LAT = [
  [760, 500],
  [640, 440],
  [520, 372],
  [400, 300],
  [280, 226],
  [160, 150],
  [70, 78],
] as const;

const DOME_MER = [
  [70, 500],
  [160, 512],
  [280, 522],
  [420, 530],
  [580, 538],
  [760, 546],
] as const;

function Hash(a: number, b: number) {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function PixelArt({ variant }: { variant: 1 | 2 | 3 }) {
  if (variant === 1) {
    const dots: React.ReactNode[] = [];
    const cols = 28, rows = 11;
    for (let c = 0; c < cols; c++) {
      const t = (c - 13.5) / 13.5;
      const h = 0.16 + 0.68 * Math.exp(-Math.pow((c - 15) / 7.5, 2)) + 0.12 * (1 - Math.abs(t));
      const filled = Math.max(1, Math.round(h * rows));
      for (let r = 0; r < filled; r++) {
        const topRow = r === filled - 1;
        const orange = topRow || Hash(c, r) > 0.78;
        dots.push(
          <circle key={`${c}-${r}`} cx={8 + c * 7.1} cy={92 - r * 7.4} r={orange ? 2.3 : 2.1} fill={orange ? "#ff7a1a" : "rgba(255,255,255,.24)"} />
        );
      }
    }
    return (
      <svg viewBox="0 0 208 100" className="stat-art" aria-hidden="true">
        {dots}
      </svg>
    );
  }
  if (variant === 2) {
    const cells: React.ReactNode[] = [];
    const cols = 13, rows = 8;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const orange = Hash(c + 4, r + 9) > 0.9;
        const x = 8 + c * 15.2, y = 8 + r * 11.2;
        cells.push(
          <g key={`${c}-${r}`} opacity={orange ? 1 : 0.42}>
            <rect x={x} y={y} width="10" height="8" rx="2" fill="none" stroke={orange ? "#ff7a1a" : "rgba(255,255,255,.7)"} strokeWidth="1.1" />
            <circle cx={x + 5} cy={y + 4} r="1.3" fill={orange ? "#ff7a1a" : "rgba(255,255,255,.7)"} />
          </g>
        );
      }
    }
    return (
      <svg viewBox="0 0 208 100" className="stat-art" aria-hidden="true">
        {cells}
      </svg>
    );
  }
  const dots: React.ReactNode[] = [];
  const rings = [14, 27, 40, 53, 66];
  for (const rad of rings) {
    const n = Math.max(8, Math.round(rad * 0.9));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rad * 0.08;
      const x = 104 + rad * Math.cos(a), y = 70 + rad * Math.sin(a) * 0.82;
      if (y > 104) continue;
      const orange = Hash(i + rad, rad) > 0.72;
      dots.push(<circle key={`${rad}-${i}`} cx={x} cy={y} r={orange ? 2.6 : 2} fill={orange ? "#ff7a1a" : "rgba(255,255,255,.26)"} />);
    }
  }
  return (
    <svg viewBox="0 0 208 108" className="stat-art" aria-hidden="true">
      {dots}
      <rect x="52" y="46" width="7" height="7" fill="#ff6600" />
      <rect x="151" y="38" width="7" height="7" fill="#ff6600" />
      <rect x="88" y="92" width="6" height="6" fill="#ff6600" />
    </svg>
  );
}

export default function Home() {
  const est = estimate(DEFAULT_WORKLOAD);
  const el = est.elasticity;
  const reco = est.recommendation;

  return (
    <>
      <HomeMotion />

      {/* ---------------------------------------------------------------- HERO */}
      <section className="hm-hero" aria-labelledby="hero-title">
        <div className="hero-kicker" aria-hidden="true" />
        <div className="hero-aura" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <WordReveal as="h1" id="hero-title" text="Cloud sizing for every workload." />
            <div className="hero-side">
              <p>We don&apos;t just quote prices. We size your workload and show what each cloud really costs.</p>
              <Link href="#product" className="btn primary">
                Learn how it works <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="hero-stage">
            <svg className="hero-dome" viewBox="0 0 1440 600" aria-hidden="true" focusable="false">
              <path className="dome-track" id="dome-track-1" d="M 40 548 C 270 466, 520 346, 700 140" />
              <path className="dome-track" id="dome-track-2" d="M 1400 548 C 1170 466, 920 346, 740 140" />
              <path className="dome-track" id="dome-track-3" d="M 20 566 C 420 470, 1020 470, 1420 566" />
              <path className="dome-track" id="dome-track-4" d="M 250 596 C 520 502, 920 502, 1190 596" />

              <g className="dome-grid" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="1.15">
                {DOME_LAT.map(([rx, ry]) => (
                  <ellipse key={`lat-${rx}`} cx="720" cy="560" rx={rx} ry={ry} />
                ))}
                {DOME_MER.map(([rx, ry]) => (
                  <ellipse key={`mer-${rx}`} cx="720" cy="560" rx={rx} ry={ry} />
                ))}
              </g>
              <g fill="none" stroke="rgba(255,255,255,.09)" strokeWidth="1">
                <path d="M0 560 L1440 560" />
                <path d="M-40 470 Q 720 430 1480 470" />
                <path d="M-80 420 Q 720 360 1520 420" />
              </g>
              <g className="dome-dots">
                <circle className="dome-dot" data-track="#dome-track-1" cx="720" cy="660" r="3.4" fill="#ff7a1a" />
                <circle className="dome-dot" data-track="#dome-track-2" cx="720" cy="660" r="3" fill="#ff7a1a" />
                <circle className="dome-dot" data-track="#dome-track-3" cx="720" cy="660" r="2.8" fill="#6d7bff" />
                <circle className="dome-dot" data-track="#dome-track-1" cx="720" cy="660" r="2.4" fill="#ffb27e" />
                <circle className="dome-dot" data-track="#dome-track-4" cx="720" cy="660" r="2.6" fill="#ff7a1a" />
                <circle className="dome-dot" data-track="#dome-track-2" cx="720" cy="660" r="2.2" fill="#8b96ff" />
              </g>
            </svg>

            <div
              className="hero-console"
              role="img"
              aria-label="An orange CloudWise console printing an estimate: await advisor.estimate for 800 users and a 260 requests per second peak, with cream and sky slabs sliding out underneath."
            >
              <div className="console-rig" aria-hidden="true">
                <div className="console-main">
                  <div className="console-lid" />
                  <div className="console-bar mono">
                    <span>
                      <b>await</b> advisor.estimate(<span className="console-args">{"{"} users: 800, peak: 260 {"}"}</span>)
                    </span>
                    <span className="console-glyphs">
                      <Cloud size={18} />
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                        <path d="M12 4v16M5.5 11 12 17.5 18.5 11" />
                      </svg>
                      <ChartIcon size={17} />
                    </span>
                  </div>
                  <div className="console-body">
                    <svg className="console-mark" viewBox="0 0 168 112" focusable="false">
                      <path className="cm-draw" d="M50 86h68a22 22 0 0 0 4.6-43.5A31 31 0 0 0 65.5 35 25 25 0 0 0 50 86Z" />
                      <path className="cm-draw" d="M58 97h52" />
                      <path className="cm-draw" d="M62 60l15-15 13 10 24-23" />
                      <circle className="cm-draw" cx="114" cy="32" r="3.4" />
                    </svg>
                    <span className="console-cap mono">CLOUD FOR EVERY WORKLOAD</span>
                  </div>
                </div>
                <div className="console-slab slab-cream mono">5 MODELS · 1 RATE CARD · 0 SPREADSHEETS</div>
                <div className="console-slab slab-sky mono">
                  {inr(reco.recommendedPlan.monthly)}/MO · SAVES {inr(el.savedPerMonth)}/MO
                </div>
              </div>
            </div>

            <div className="hero-nodes" aria-hidden="true">
              {HERO_NODES.map((n, i) => (
                <span
                  key={n.label + i}
                  className={`hn-slot n${i + 1}${n.side === "center" ? " center" : ""}`}
                  style={
                    n.side === "left"
                      ? { left: `${n.offset}%`, top: `${n.y}%` }
                      : n.side === "right"
                        ? { right: `${n.offset}%`, top: `${n.y}%` }
                        : { left: "50%", bottom: 0 }
                  }
                >
                  <span className="hero-node">
                    <i />
                    <em className="mono">{n.label}</em>
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- LOGOS */}
      <section className="hm-logos" aria-label="The five ABES Cloud service models">
        <div className="logos-panel" data-reveal-group>
          <span className="logos-label mono" data-reveal>
            ONE RATE CARD · FIVE SERVICE MODELS · FICTIONAL ABES CLOUD PRICES
          </span>
          <div className="logos-row">
            {RATE_MODELS.map((m) => (
              <div className="logo-word" key={m.name} title={m.sub} data-reveal>
                <m.Icon size={20} />
                <span className="logo-word-name">{m.name}</span>
                <span className="logo-word-sub mono">{m.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- PRODUCT */}
      <section id="product" className="hm-product">
        <div className="wrap">
          <div className="prod-top" data-reveal-group>
            <span className="hm-label mono" data-reveal>
              Product
            </span>
            <WordReveal as="h2" text="A workload with a 24-hour curve can price five models in seconds" />
          </div>
          <ProductAccordion />
        </div>
      </section>

      {/* ------------------------------------------------------------ FEATURES */}
      <section id="features" className="hm-features">
        <svg className="features-swirl" viewBox="0 0 700 430" aria-hidden="true">
          <g fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="1">
            {Array.from({ length: 16 }, (_, i) => (
              <ellipse key={i} cx="150" cy="360" rx={60 + i * 34} ry={50 + i * 22} transform={`rotate(${-34 + i * 2.4} 150 360)`} />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={`M-20 ${330 + i * 9} Q 180 ${120 + i * 18} 420 ${40 + i * 30}`} />
            ))}
          </g>
        </svg>
        <div className="wrap">
          <div className="ft-head">
            <WordReveal as="h2" text="Features" />
            <p data-reveal>Describe the workload once. The engine recommends, prices, simulates and saves — no spreadsheet in between.</p>
          </div>
          <FeaturesTabs />
        </div>
      </section>

      {/* --------------------------------------------------------------- STATS */}
      <section className="hm-stats" aria-labelledby="stats-title">
        <div className="wrap">
          <WordReveal as="h2" id="stats-title" text="Already carrying every number your cloud decision depends on." />
          <div className="stats-cards" data-reveal-group>
            <article className="stat-card stat-1" data-reveal>
              <span className="stat-icon">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 18l5-6 4 3 7-9" />
                  <path d="M4 21h16" />
                </svg>
              </span>
              <div className="stat-num">{inr(el.savedPerMonth)} saved</div>
              <p className="stat-cap">every month by scaling elastically on the College ERP curve</p>
              <div className="stat-art-wrap">
                <PixelArt variant={1} />
              </div>
            </article>
            <article className="stat-card stat-2" data-reveal>
              <span className="stat-icon">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="5" width="16" height="5" rx="1.5" />
                  <rect x="4" y="14" width="16" height="5" rx="1.5" />
                  <path d="M8 7.5h.01M8 16.5h.01" />
                </svg>
              </span>
              <div className="stat-num">{el.wastePct}% waste</div>
              <p className="stat-cap">
                if you provision {el.peakInstances} {el.target.label} instances for the {est.summary.peakRps} req/s peak all day
              </p>
              <div className="stat-art-wrap">
                <PixelArt variant={2} />
              </div>
            </article>
            <article className="stat-card stat-3" data-reveal>
              <span className="stat-icon">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3 4 6.5v5.2c0 4.3 3.2 7.8 8 9.3 4.8-1.5 8-5 8-9.3V6.5L12 3Z" />
                  <path d="M12 8v5M12 16h.01" />
                </svg>
              </span>
              <div className="stat-num">{el.breachHours.length} breach hours</div>
              <p className="stat-cap">
                when traffic jumps before a new instance can arrive after the {SYSTEM.scaleUpDelayHours}-hour delay
              </p>
              <div className="stat-art-wrap">
                <PixelArt variant={3} />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- CONTROL AND SCALE */}
      <Collateral />

      {/* -------------------------------------------------- STORIES + FEATURED */}
      <section className="hm-stories" aria-label="Recommendation rules and rate card">
        <svg className="stories-bg" viewBox="0 0 1440 830" aria-hidden="true">
          <g fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="1">
            {[300, 420, 540, 660, 780].map((r) => (
              <circle key={r} cx="1470" cy="690" r={r} />
            ))}
            {Array.from({ length: 14 }, (_, i) => {
              const a = ((178 + i * 5.5) * Math.PI) / 180;
              return <line key={i} x1="1470" y1="690" x2={1470 + 860 * Math.cos(a)} y2={690 + 860 * Math.sin(a)} />;
            })}
          </g>
          <g fill="rgba(31,30,30)" stroke="rgba(255,255,255,.26)" strokeWidth="1">
            {Array.from({ length: 16 }, (_, i) => {
              const r = 380 + (i % 4) * 110;
              const a = ((188 + i * 4.4) * Math.PI) / 180;
              return <circle key={i} cx={1470 + r * Math.cos(a)} cy={690 + r * Math.sin(a)} r="9" />;
            })}
          </g>
        </svg>

        <div className="wrap stories-inner" data-reveal-group>
          <div className="story-pair story-white">
            <div className="story-name" data-reveal>
              <svg className="story-watermark" viewBox="0 0 236 228" aria-hidden="true">
                <g fill="none" stroke="rgba(0,0,0,.1)" strokeWidth="1.4">
                  <path d="M110 228 C 130 176, 180 160, 236 158" />
                  <path d="M150 228 C 164 190, 200 182, 236 180" />
                  <path d="M190 228 C 198 208, 214 202, 236 200" />
                </g>
              </svg>
              <div className="story-brand">
                <span className="story-big">S1</span>
                <span className="story-brand-sub mono">CAMPUS DATA RULE</span>
              </div>
              <div className="story-person">
                <span className="story-avatar" aria-hidden="true">
                  S1
                </span>
                <div>
                  <b>Campus constraint</b>
                  <small>Checked before cost</small>
                </div>
              </div>
            </div>
            <span className="story-link" aria-hidden="true" />
            <div className="story-quote" data-reveal>
              <blockquote>
                “Your data must stay on campus. Only the deployment that keeps it there is considered — before any price is
                compared.”
              </blockquote>
              <Link href="/how-we-decide" className="story-btn">
                Read rule S1 <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="story-pair story-blue">
            <div className="story-name" data-reveal>
              <svg className="story-watermark" viewBox="0 0 236 228" aria-hidden="true">
                <g fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="1.4">
                  <path d="M110 228 C 130 176, 180 160, 236 158" />
                  <path d="M150 228 C 164 190, 200 182, 236 180" />
                  <path d="M190 228 C 198 208, 214 202, 236 200" />
                </g>
              </svg>
              <div className="story-brand">
                <span className="story-big">S4</span>
                <span className="story-brand-sub mono">OS CONTROL RULE</span>
              </div>
              <div className="story-person">
                <span className="story-avatar" aria-hidden="true">
                  S4
                </span>
                <div>
                  <b>No OS control needed</b>
                  <small>PaaS over SaaS at 800 users</small>
                </div>
              </div>
            </div>
            <span className="story-link" aria-hidden="true" />
            <div className="story-quote" data-reveal>
              <blockquote>
                “No OS control is needed, and PaaS ({inr(est.options[2].total)}) is cheaper than SaaS ({inr(est.options[3].total)}) for 800
                users.”
              </blockquote>
              <Link href="/how-we-decide" className="story-btn">
                Read rule S4 <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        <div className="featured-band" data-reveal-group>
          <div className="featured-left" data-reveal>
            <span className="featured-label mono">Featured / Rate card</span>
            <Link href="/how-we-decide#rate-card" className="featured-btn">
              Read the rate card <ArrowRight size={14} />
            </Link>
          </div>
          <p className="featured-copy" data-reveal>
            Five service models, one fictional ABES Cloud rate card. Every price lives in one config file and every screen follows.
          </p>
          <figure className="featured-art" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/art/rate-card.png"
              alt="ABES Cloud rate card: one rate card, five models — IaaS on-demand, IaaS reserved, PaaS, SaaS and on-premise."
              width={1440}
              height={1080}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
      </section>

      {/* ----------------------------------------------------------------- API */}
      <section id="api" className="hm-api">
        <div className="wrap api-grid" data-reveal-group>
          <div className="api-left">
            <WordReveal as="h2" text="Your first estimate is one API call away." />
            <div className="api-actions" data-reveal>
              <Link href="/advisor" className="btn primary">
                Open advisor <ArrowRight size={14} />
              </Link>
              <Link href="/how-we-decide#api" className="btn dark">
                Follow the quickstart
              </Link>
            </div>
          </div>
          <div className="api-frame" data-reveal>
            <ApiTabs />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- RULES/CONTROL */}
      <section id="controls" className="hm-controls" aria-labelledby="controls-title">
        <div className="orbit-wrap" aria-hidden="true">
          <BoundaryNet />
        </div>
        <div className="wrap controls-inner">
          <span className="hm-label mono" data-reveal>
            Rules and control
          </span>
          <WordReveal as="h2" id="controls-title" text="Every number needs a rule." />

          <div className="control-cards" data-reveal-group>
            <article className="control-card c-rules" data-reveal>
              <h3>Rules</h3>
              <p>Five service rules and four deployment rules. First match wins, and every reason is shown.</p>
              <ControlArt kind="rules" />
            </article>

            <article className="control-card c-assume" data-reveal>
              <h3>Assumptions</h3>
              <p>Five modelling assumptions, each a named constant in one config file.</p>
              <ControlArt kind="assume" />
            </article>

            <article className="control-card c-rate" data-reveal>
              <h3>Rate card</h3>
              <p>Fictional ABES Cloud prices. Compute, storage and transfer are split on every estimate.</p>
              <ControlArt kind="rate" />
            </article>
          </div>

          <div className="controls-foot" data-reveal>
            <p>Give your answers room to work. Every recommendation rule, assumption and price is written down.</p>
            <div className="controls-actions">
              <Link href="/how-we-decide" className="btn light">
                Read how we decide <ArrowRight size={14} />
              </Link>
              <Link href="/scenarios" className="btn dark">
                Saved scenarios
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- CTA */}
      <section className="hm-cta" aria-labelledby="cta-title">
        <div className="wrap">
          <div className="cta-box on-cream">
            <div className="cta-art" aria-hidden="true">
              <svg className="cta-art-svg" viewBox="0 0 772 380" preserveAspectRatio="xMidYMid slice">
                <g fill="none" stroke="rgba(0,0,0,.14)" strokeWidth="1.2">
                  {[64, 110, 160, 214, 272, 334].map((r) => (
                    <circle key={r} cx="96" cy="330" r={r} />
                  ))}
                  {Array.from({ length: 12 }, (_, i) => {
                    const a = ((252 + i * 7) * Math.PI) / 180;
                    return <line key={i} x1="96" y1="330" x2={96 + 560 * Math.cos(a)} y2={330 + 560 * Math.sin(a)} />;
                  })}
                  <path d="M360 0 C 390 90, 520 130, 772 118" />
                  <path d="M410 0 C 438 60, 560 92, 772 80" />
                  <path d="M-20 86 C 120 110, 240 200, 312 380" />
                </g>
                <g fill="none" stroke="#ff6600" strokeWidth="1.4">
                  <circle cx="610" cy="60" r="8" />
                  <circle cx="504" cy="34" r="8" />
                  <path d="M694 118 C 706 154, 724 168, 764 174" />
                  <path d="M0 212 C 60 226, 96 252, 128 292" />
                </g>
                <g fill="rgba(0,0,0,.42)" fontFamily="ui-monospace, monospace" fontSize="10">
                  <text x="584" y="94">
                    {"{0.6, 0.3}"}
                  </text>
                  <text x="652" y="216">
                    {"{0.4, -0.2}"}
                  </text>
                  <text x="345" y="364">
                    {"{0.2, -0.6}"}
                  </text>
                </g>
                <g fill="#ff6600">
                  <rect x="572" y="268" width="6" height="6" />
                  <rect x="726" y="302" width="6" height="6" />
                  <rect x="468" y="316" width="6" height="6" />
                </g>
              </svg>
              <div className="cta-prompt-wrap">
                <div className="cta-prompt-inner" data-reveal>
                  <PromptCard />
                </div>
              </div>
            </div>
            <div className="cta-copy">
              <WordReveal as="h2" id="cta-title" text="Start sizing in seconds" to="#111010" />
              <p data-reveal>Open the advisor, pick a template and see every option in one pass.</p>
              <div className="cta-actions" data-reveal>
                <Link href="/advisor" className="btn primary">
                  Open advisor <ArrowRight size={14} />
                </Link>
                <Link href="/how-we-decide" className="btn">
                  How we decide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
