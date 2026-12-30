"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Close, LogoMark, Menu } from "./Icons";

const LINKS = [
  { href: "/#product", label: "Product", hash: true },
  { href: "/#features", label: "Features", hash: true },
  { href: "/advisor", label: "Advisor" },
  { href: "/how-we-decide", label: "How we decide" },
  { href: "/scenarios", label: "Scenarios" },
  { href: "/compare", label: "Compare" },
];

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isOn = (l: (typeof LINKS)[number]) =>
    !l.hash && (pathname === l.href || pathname.startsWith(l.href + "/"));

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link href="/" className="logo" aria-label="CloudWise home">
          <LogoMark size={27} />
          <span>CloudWise</span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isOn(l) ? "on" : ""}
              aria-current={isOn(l) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="nav-right">
          <Link href="/how-we-decide" className="nav-ghost">
            Rules
          </Link>
          <Link href="/advisor" className="btn primary nav-cta">
            Open advisor <ArrowRight size={14} />
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <div className="wrap">
            <nav aria-label="Mobile">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={isOn(l) ? "on" : ""}
                  aria-current={isOn(l) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </nav>
            <Link href="/advisor" className="btn primary mobile-cta" onClick={() => setOpen(false)}>
              Open advisor <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
