import type { Metadata } from "next";
import Link from "next/link";
import { Funnel_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { ArrowRight, LogoMark } from "@/components/Icons";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";
import "./home.css";

const display = Funnel_Sans({ subsets: ["latin"], display: "swap", variable: "--font-display" });
const body = Inter({ subsets: ["latin"], display: "swap", variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "CloudWise — cloud sizing and cost advisor",
    template: "%s · CloudWise",
  },
  description:
    "Pick the right cloud for every workload. CloudWise recommends a service and deployment model, prices five options on the fictional ABES Cloud rate card and simulates elasticity hour by hour.",
  applicationName: "CloudWise",
  openGraph: {
    title: "CloudWise — cloud sizing for every workload",
    description:
      "Size a workload once, price five cloud models, simulate elasticity hour by hour and share the estimate as a link or PDF.",
    type: "website",
    images: [{ url: "/art/og-cloudwise.png", width: 1200, height: 630, alt: "CloudWise — cloud sizing for every workload" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CloudWise — cloud sizing for every workload",
    images: ["/art/og-cloudwise.png"],
  },
};

/**
 * Runs before the hero paints: when motion is allowed, the hero intro pieces
 * wait hidden for the GSAP timeline (`data-motion="pending"`), so there is no
 * flash of the pre-animation hero. A 2.5 s failsafe releases the state if the
 * client bundle never executes.
 */
const MOTION_BOOT = `(function(){try{var d=document.documentElement;if(!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.setAttribute('data-motion','pending');setTimeout(function(){if(!d.hasAttribute('data-motion-ready'))d.removeAttribute('data-motion')},2500);}catch(e){}})();`;

const LOWER_LINKS = [
  ["Advisor", "/advisor"],
  ["How we decide", "/how-we-decide"],
  ["Scenarios", "/scenarios"],
  ["Compare", "/compare"],
  ["Rate card", "/how-we-decide#rate-card"],
  ["Health", "/health"],
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT }} />
        <a className="skip" href="#main">
          Skip to content
        </a>

        <div className="banner" role="note" aria-label="Simulation notice">
          <span className="dot" aria-hidden="true" />
          <span>
            Simulation only · fictional ABES Cloud rate card · nothing is ever charged
          </span>
        </div>

        <SiteNav />

        <main id="main">{children}</main>

        <footer className="site-footer">
          <div className="wrap">
            <div className="foot-top">
              <Link href="/" className="foot-logo" aria-label="CloudWise home">
                <LogoMark size={42} />
                <span>CloudWise</span>
              </Link>

              <div className="foot-cols">
                <div className="foot-col foot-nav">
                  <span className="foot-label">Navigation</span>
                  <div className="foot-nav-grid">
                    <Link href="/advisor">Advisor</Link>
                    <Link href="/how-we-decide">How we decide</Link>
                    <Link href="/scenarios">Scenarios</Link>
                    <Link href="/compare">Compare</Link>
                    <Link href="/how-we-decide#rate-card">Rate card</Link>
                    <Link href="/how-we-decide#assumptions">Assumptions</Link>
                    <Link href="/how-we-decide#api">API reference</Link>
                    <Link href="/health">Health check</Link>
                  </div>
                </div>
                <div className="foot-col foot-ref">
                  <span className="foot-label">Reference</span>
                  <p>Simulation only. Nothing is ever charged.</p>
                  <p className="mono">Fictional ABES Cloud rate card</p>
                  <p className="mono">Cloud Hackathon 2026 · Problem 2</p>
                </div>
              </div>
            </div>

            <div className="foot-config">
              <span className="foot-config-title">One config file drives every price and rule.</span>
              <Link href="/how-we-decide#rate-card" className="foot-config-box">
                <span className="mono">src/config/params.ts</span>
                <span className="foot-config-btn">Read rules <ArrowRight size={14} /></span>
              </Link>
            </div>

            <div className="foot-links">
              {LOWER_LINKS.map(([label, href]) => (
                <Link key={label} href={href}>
                  {label}
                </Link>
              ))}
              <a href="https://www.agentmail.to/" target="_blank" rel="noreferrer noopener" className="foot-ref-link">
                Design reference
              </a>
            </div>

            <div className="foot-legal">
              <span>© 2026 CloudWise · Cloud Hackathon 2026 · Problem 2</span>
              <span>Simulation only</span>
              <span>Fictional rate card</span>
              <span>Nothing charged</span>
              <span>ABES Engineering College</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
