import Link from "next/link";
import { ArrowRight } from "@/components/Icons";
import { estimate } from "@/lib/engine";
import { inr } from "@/lib/format";
import { DEFAULT_WORKLOAD } from "@/lib/templates";
import { WordReveal } from "./WordReveal";

/**
 * "Control and scale" band — pairs the generated CloudWise collateral collage
 * (estimate console, ABES Cloud rate card, saved-scenario invoice) with copy
 * and floating DOM callouts that drift over the image.
 */
export function Collateral() {
  const est = estimate(DEFAULT_WORKLOAD);
  const saved = est.elasticity.savedPerMonth;
  const cheapest = est.recommendation.cheapest;

  return (
    <section id="collateral" className="hm-collateral" aria-labelledby="collateral-title">
      <div className="wrap coll-grid">
        <div className="coll-art">
          <div className="coll-frame" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/art/control-and-scale.png"
              alt="CloudWise collateral collage: an orange estimate console for 800 users, the ABES Cloud rate card and a saved-scenario invoice showing ₹7,810 per month."
              width={1600}
              height={1000}
              loading="lazy"
              decoding="async"
            />
            <span className="coll-chip chip-a mono">
              <i className="dot dot-orange" /> EST-0001 · PAAS · PUBLIC
            </span>
            <span className="coll-chip chip-b mono">
              <i className="dot dot-green" /> {inr(saved)} saved / mo
            </span>
            <span className="coll-chip chip-c mono">
              /scenario/k3x9a2q1 <ArrowRight size={12} />
            </span>
          </div>
          <p className="coll-caption mono">
            Generated CloudWise collateral · cheapest line {cheapest.label} · {inr(cheapest.total)} / mo
          </p>
        </div>

        <div className="coll-copy">
          <span className="hm-label mono" data-reveal>
            Control and scale
          </span>
          <WordReveal as="h2" id="collateral-title" text="Every estimate becomes collateral you can share." />
          <p className="coll-lead" data-reveal>
            One workload in, a full cost pack out: a saved scenario, a side-by-side comparison, a five-section PDF and an API
            response — all priced from the same rate card.
          </p>

          <ul className="coll-list">
            <li data-reveal>
              <b className="mono">01</b>
              <div>
                <strong>Saved links</strong>
                <span>Every scenario lands in Postgres with a permanent URL and the full breakdown attached.</span>
              </div>
            </li>
            <li data-reveal>
              <b className="mono">02</b>
              <div>
                <strong>Compare &amp; export</strong>
                <span>Put two saved scenarios side by side, or print a clean report with all five sections at once.</span>
              </div>
            </li>
            <li data-reveal>
              <b className="mono">03</b>
              <div>
                <strong>One rate card</strong>
                <span>Five models priced from a single config file, so the console, invoice and PDF never disagree.</span>
              </div>
            </li>
          </ul>

          <div className="coll-actions" data-reveal>
            <Link href="/scenarios" className="btn primary">
              Open scenarios <ArrowRight size={14} />
            </Link>
            <Link href="/compare" className="btn dark">
              Compare two scenarios
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
