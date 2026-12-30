"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { animate, svg as animeSvg, stagger } from "animejs";

/** Coordinate pairs cycled through the hero nodes (agentmail-style live readouts). */
const COORDS: [number, number][] = [
  [0.2, 0.6],
  [-0.3, 0.2],
  [0.4, -0.2],
  [0.3, 0.2],
  [-0.2, -0.3],
  [0.0, 0.7],
  [0.6, 0.3],
  [-0.1, 0.5],
  [0.5, -0.4],
  [0.2, -0.2],
  [-0.4, 0.1],
  [0.1, 0.4],
  [0.3, -0.1],
  [-0.5, 0.3],
];

function fmtCoord(x: number, y: number) {
  const f = (n: number) => (Math.abs(n) < 0.05 ? "0.0" : n.toFixed(1));
  return `{${f(x)}, ${f(y)}}`;
}

/**
 * One client component drives every GSAP timeline on the home page:
 * hero intro, word-by-word scroll reveals, box-by-box reveals, parallax,
 * live coordinate labels, dome dots and the console tilt.
 */
export function HomeMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger, CustomEase, MotionPathPlugin);
    CustomEase.create("cwOut", "M0,0 C0.23,1 0.32,1 1,1");
    CustomEase.create("cwScroll", "M0,0 C0.61,1 0.88,1 1,1");
    CustomEase.create("cwSwap", "M0,0 C0.37,0 0.63,1 1,1");

    const ac = new AbortController();
    const { signal } = ac;
    const timers: number[] = [];
    let observer: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      /* ------------------------------------------------------------ HERO INTRO */
      const heroWords = gsap.utils.toArray<HTMLElement>(".hm-hero .wr-i");
      const tl = gsap.timeline({ delay: 0.12 });

      if (heroWords.length) {
        tl.set(heroWords, { color: "#ff6600" }, 0)
          .fromTo(heroWords, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "cwOut", stagger: 0.06 }, 0)
          .to(heroWords, { color: "#ffffff", duration: 1, ease: "cwSwap", stagger: 0.06 }, 0.3);
      }

      tl.fromTo(
        ".hero-side > *",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, ease: "cwOut", stagger: 0.08 },
        0.25
      )
        .fromTo(".hero-dome", { opacity: 0 }, { opacity: 1, duration: 1.1, ease: "power1.out" }, 0.3)
        .fromTo(
          ".hero-console",
          { opacity: 0, y: 30, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "cwOut" },
          0.2
        )
        .fromTo(
          ".hero-node",
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 0.6, ease: "cwOut", stagger: 0.07 },
          0.85
        )
        .fromTo(
          ".slab-cream",
          { y: -6, opacity: 0.35 },
          { y: 34, opacity: 1, duration: 0.8, ease: "cwOut" },
          0.74
        )
        .fromTo(
          ".slab-sky",
          { y: -6, opacity: 0.35 },
          { y: 66, opacity: 1, duration: 0.8, ease: "cwOut" },
          0.88
        );

      // Hero is now fully managed by GSAP — release the pre-hydration pending state.
      document.documentElement.removeAttribute("data-motion");

      /* --------------------------------------------- CONSOLE MARK (anime.js draw) */
      const markPaths = gsap.utils.toArray<SVGGeometryElement>(".console-mark .cm-draw");
      if (markPaths.length) {
        const drawables = animeSvg.createDrawable(markPaths);
        animate(drawables, {
          draw: ["0 0", "0 1"],
          duration: 1300,
          delay: stagger(150, { start: 800 }),
          ease: "inOutQuad",
        });
      }

      /* ------------------------------------------ DOME ORBIT DOTS (motion path) */
      gsap.utils.toArray<SVGCircleElement>(".dome-dot").forEach((dot, i) => {
        const track = dot.dataset.track ? document.querySelector<SVGPathElement>(dot.dataset.track) : null;
        if (!track) return;
        gsap.to(dot, {
          motionPath: { path: track, align: track, alignOrigin: [0.5, 0.5] },
          duration: 17 + (i % 4) * 3.5,
          delay: i * 2.6,
          repeat: -1,
          ease: "none",
        });
      });

      /* ------------------------------------------------- CONSOLE TILT (quickTo) */
      const stage = document.querySelector<HTMLElement>(".hero-stage");
      const rig = document.querySelector<HTMLElement>(".console-rig");
      if (stage && rig && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const rx = gsap.quickTo(rig, "rotationX", { duration: 0.7, ease: "power3.out" });
        const ry = gsap.quickTo(rig, "rotationY", { duration: 0.7, ease: "power3.out" });
        stage.addEventListener(
          "pointermove",
          (e) => {
            const r = stage.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height * 0.42;
            ry(gsap.utils.clamp(-1, 1, (e.clientX - cx) / (r.width * 0.46)) * 5);
            rx(gsap.utils.clamp(-1, 1, -(e.clientY - cy) / (r.height * 0.5)) * 4);
          },
          { signal }
        );
        stage.addEventListener("pointerleave", () => {
          rx(0);
          ry(0);
        }, { signal });
      }

      /* ------------------------------------------------ LIVE COORDINATE LABELS */
      const labels = gsap.utils.toArray<HTMLElement>(".hero-node em");
      let heroVisible = true;
      let tick = 0;
      const hero = document.querySelector<HTMLElement>(".hm-hero");
      if (hero && labels.length) {
        observer = new IntersectionObserver((entries) => {
          heroVisible = entries.some((e) => e.isIntersecting);
        }, { threshold: 0.05 });
        observer.observe(hero);
        timers.push(
          window.setInterval(() => {
            if (!heroVisible || document.hidden) return;
            tick += 1;
            labels.forEach((el, i) => {
              const [x, y] = COORDS[(i * 3 + tick * 2) % COORDS.length];
              const next = fmtCoord(x, y);
              if (el.textContent === next) return;
              el.textContent = next;
              gsap.fromTo(el, { opacity: 0.25, y: 3 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", overwrite: true });
            });
          }, 1800)
        );
      }

      /* -------------------------------------- WORD-BY-WORD SCROLL REVEALS */
      gsap.utils.toArray<HTMLElement>("[data-words]").forEach((heading) => {
        if (heading.closest(".hm-hero")) return;
        const words = Array.from(heading.querySelectorAll<HTMLElement>(".wr-i"));
        if (!words.length) return;
        const to = heading.dataset.wordsTo || "#ffffff";
        gsap.set(words, { opacity: 0, color: "#ff6600" });
        ScrollTrigger.create({
          trigger: heading,
          start: "top 86%",
          once: true,
          onEnter: () => {
            gsap
              .timeline()
              .to(words, { opacity: 1, duration: 0.7, ease: "cwScroll", stagger: 0.06 }, 0)
              .to(words, { color: to, duration: 1, ease: "cwSwap", stagger: 0.06 }, 0.3);
          },
        });
      });

      /* ------------------------------------------- BOX-BY-BOX SCROLL REVEALS */
      const allReveal = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      const grouped = new Map<HTMLElement, HTMLElement[]>();
      const loose: HTMLElement[] = [];
      allReveal.forEach((el) => {
        const group = el.closest<HTMLElement>("[data-reveal-group]");
        if (group) {
          const list = grouped.get(group) ?? [];
          list.push(el);
          grouped.set(group, list);
        } else {
          loose.push(el);
        }
      });

      const reveal = (batch: HTMLElement[]) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: "cwOut",
          stagger: 0.085,
          overwrite: true,
          clearProps: "transform",
        });

      if (allReveal.length) {
        gsap.set(allReveal, { opacity: 0, y: 26, scale: 0.985 });
        grouped.forEach((els, container) => {
          ScrollTrigger.create({
            trigger: container,
            start: "top 86%",
            once: true,
            onEnter: () => reveal(els),
          });
        });
        if (loose.length) {
          ScrollTrigger.batch(loose, {
            start: "top 90%",
            once: true,
            interval: 0.08,
            batchMax: 8,
            onEnter: (batch) => reveal(batch as HTMLElement[]),
          });
        }
      }

      /* --------------------------------------------- STATS PIXEL ART POP-IN */
      gsap.utils.toArray<HTMLElement>(".stat-card").forEach((card) => {
        const art = Array.from(card.querySelectorAll<SVGElement>(".stat-art > *"));
        if (!art.length) return;
        gsap.set(art, { scale: 0.2, transformOrigin: "50% 50%" });
        ScrollTrigger.create({
          trigger: card,
          start: "top 82%",
          once: true,
          onEnter: () => {
            gsap.to(art, {
              scale: 1,
              duration: 0.55,
              ease: "back.out(1.6)",
              stagger: { each: 0.007, from: "start" },
              delay: 0.3,
            });
          },
        });
      });

      /* ------------------------------------------------------- ORBIT ENTRANCE */
      gsap.from(".orbit-svg", {
        opacity: 0,
        y: 46,
        duration: 1.2,
        ease: "cwOut",
        scrollTrigger: { trigger: ".hm-controls", start: "top 78%", once: true },
      });

      /* ------------------------------------------------------ SCROLL PARALLAX */
      gsap.to(".hero-dome", {
        yPercent: 8,
        ease: "none",
        scrollTrigger: { trigger: ".hm-hero", start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".features-swirl", {
        yPercent: -10,
        rotate: 5,
        ease: "none",
        scrollTrigger: { trigger: ".hm-features", start: "top bottom", end: "bottom top", scrub: 0.6 },
      });
      gsap.to(".stories-bg", {
        yPercent: 5,
        ease: "none",
        scrollTrigger: { trigger: ".hm-stories", start: "top bottom", end: "bottom top", scrub: 0.6 },
      });
      gsap.to(".cta-art-svg", {
        scale: 1.06,
        ease: "none",
        scrollTrigger: { trigger: ".hm-cta", start: "top bottom", end: "bottom top", scrub: 0.6 },
      });
    });

    // Failsafe: make sure the pending state never outlives the effect.
    const failsafe = window.setTimeout(() => document.documentElement.removeAttribute("data-motion"), 2600);
    timers.push(failsafe);

    return () => {
      ac.abort();
      observer?.disconnect();
      timers.forEach((t) => {
        window.clearInterval(t);
        window.clearTimeout(t);
      });
      ctx.revert();
      document.documentElement.removeAttribute("data-motion");
    };
  }, []);

  return null;
}
