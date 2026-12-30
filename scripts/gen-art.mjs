// Generates the clean CloudWise collateral images in public/art/.
// Usage: node scripts/gen-art.mjs   (expects the dev/preview server on :3000 for fonts)
// Outputs: control-and-scale.png, rate-card.png, scenario-invoice.png, og-cloudwise.png
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('C:/Users/prans/Downloads/cloudwise/.agents/skills/reverse-engineer-website/scripts/');
const { chromium } = require('playwright-core');

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '..', 'public', 'art');
const BASE = process.env.ART_BASE || 'http://localhost:3000';
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true, channel: 'chrome' });

// ---- grab the real Funnel Sans / Inter / JetBrains Mono faces from the running site.
// Font extraction happens on its own page which is closed before rendering, so a
// slow navigation can never replace the generated documents below.
let assets = { faceCss: '', display: '', body: '', mono: '' };
{
  const fontPage = await browser.newPage();
  try {
    await fontPage.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assets = await fontPage.evaluate(() => {
      let faceCss = '';
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules)) {
            if (rule.constructor.name === 'CSSFontFaceRule') faceCss += rule.cssText + '\n';
          }
        } catch {
          /* cross-origin sheet */
        }
      }
      const cs = getComputedStyle(document.documentElement);
      return {
        faceCss,
        display: cs.getPropertyValue('--font-display').trim(),
        body: cs.getPropertyValue('--font-body').trim(),
        mono: cs.getPropertyValue('--font-mono').trim(),
      };
    });
  } catch (err) {
    console.warn('font extraction failed, falling back to system fonts:', err.message);
  }
  await fontPage.close();
}

const faceCss = assets.faceCss.replaceAll('url(/_next/', `url(${BASE}/_next/`);

const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 });
const page = await context.newPage();
const ogContext = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const ogPage = await ogContext.newPage();

// ---------------------------------------------------------------------------
// Shared CSS
// ---------------------------------------------------------------------------
const css = `
${faceCss}
:root {
  --display: ${assets.display || "'Segoe UI'"}, "Segoe UI", system-ui, sans-serif;
  --sans: ${assets.body || "'Segoe UI'"}, "Segoe UI", system-ui, sans-serif;
  --mono: ${assets.mono || "Consolas"}, Consolas, ui-monospace, monospace;
  --ink: #1c0c02;
  --orange: #ff6600;
  --orange2: #ff812a;
  --cream: #cbb29f;
  --sky: #accae2;
  --paper: #ecebe6;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #111010; }
.stage { position: relative; overflow: hidden; color: #fff; font-family: var(--sans); background: #111010; }
.stage.dark-bg {
  background:
    radial-gradient(820px 560px at 82% 88%, rgba(255,102,0,.26), transparent 68%),
    radial-gradient(640px 460px at 8% 4%, rgba(255,102,0,.10), transparent 70%),
    linear-gradient(140deg, #272421 0%, #181716 46%, #111010 100%);
}
.floor {
  position: absolute; left: -20%; right: -20%; bottom: -16%; height: 68%;
  background-image: linear-gradient(rgba(255,255,255,.085) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.085) 1px, transparent 1px);
  background-size: 68px 68px;
  transform: perspective(900px) rotateX(62deg); transform-origin: 50% 100%;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 46%, #000 82%, transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 46%, #000 82%, transparent 100%);
}
.dots {
  position: absolute; inset: 0;
  background-image: radial-gradient(rgba(255,255,255,.17) 1.2px, transparent 1.4px); background-size: 22px 22px;
  -webkit-mask-image: radial-gradient(ellipse 62% 58% at 48% 42%, #000, transparent 76%);
  mask-image: radial-gradient(ellipse 62% 58% at 48% 42%, #000, transparent 76%);
  opacity: .5;
}
.hairline { position: absolute; left: 0; right: 0; top: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.24), transparent); }
.plus { position: absolute; font-family: var(--mono); font-size: 22px; font-weight: 300; color: rgba(255,255,255,.3); line-height: 1; }

/* ---------- orange estimate console ---------- */
.console { position: absolute; width: 760px; transform-origin: top left; }
.c-main {
  position: relative; z-index: 2; overflow: hidden; border-radius: 12px;
  background: linear-gradient(180deg, #ff6d0d, #ff5c00);
  box-shadow: 0 64px 110px -38px rgba(255,102,0,.5), 0 3px 0 rgba(0,0,0,.35);
}
.c-lid {
  height: 26px; background-color: #ff812a; border-bottom: 1px solid rgba(70,24,0,.34);
  background-image: repeating-linear-gradient(90deg, transparent 0 9px, rgba(70,24,0,.16) 9px 10px);
  background-size: 100% 8px; background-repeat: repeat-x; background-position: 0 9px;
}
.c-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 20px 24px; border-bottom: 1px solid rgba(70,24,0,.34);
  font-family: var(--mono); font-size: 17.5px; letter-spacing: -0.01em; color: #241005;
}
.c-bar b { font-weight: 700; }
.c-glyphs { display: inline-flex; align-items: center; gap: 18px; color: rgba(36,16,5,.72); flex: none; }
.c-body { position: relative; height: 336px; display: grid; place-items: center; }
.c-body::before {
  content: ""; position: absolute; inset: 0;
  background-image: radial-gradient(rgba(70,24,0,.22) 1.1px, transparent 1.3px); background-size: 20px 20px; opacity: .8;
}
.c-mark { width: 236px; height: auto; position: relative; }
.c-cap {
  position: absolute; right: 26px; bottom: 22px; font-family: var(--mono); font-size: 13px;
  letter-spacing: .18em; color: rgba(60,20,0,.76);
}
.slab {
  position: absolute; top: 100%; height: 60px; margin-top: -60px; z-index: 1; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--mono); font-size: 13.5px; letter-spacing: .18em;
  box-shadow: 0 26px 38px -24px rgba(0,0,0,.85);
  background-image: radial-gradient(rgba(0,0,0,.07) 1.1px, transparent 1.3px); background-size: 12px 12px;
}
.slab-cream { left: 26px; right: 26px; transform: translateY(30px); background-color: var(--cream); color: rgba(59,43,32,.86); }
.slab-sky { left: 54px; right: 54px; transform: translateY(58px); background-color: var(--sky); color: rgba(34,50,66,.86); }

/* ---------- cream rate-card sheet ---------- */
.rate {
  position: absolute; transform-origin: center; overflow: hidden;
  background-color: #ecebe6; color: #1f1c19; border-radius: 14px; padding: 34px 34px 28px;
  box-shadow: 0 60px 100px -44px rgba(0,0,0,.85), 0 2px 0 rgba(255,255,255,.5) inset;
  background-image: radial-gradient(rgba(0,0,0,.055) 1px, transparent 1.2px); background-size: 11px 11px;
}
.r-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 16px; border-bottom: 1px solid rgba(31,28,25,.16); }
.r-brand { display: inline-flex; align-items: center; gap: 8px; font-family: var(--display); font-size: 21px; font-weight: 600; letter-spacing: -0.02em; }
.r-kicker { font-family: var(--mono); font-size: 10.5px; letter-spacing: .12em; color: rgba(31,28,25,.62); white-space: nowrap; }
.rate h2 { font-family: var(--display); font-weight: 500; font-size: 37px; line-height: 1.02; letter-spacing: -0.035em; margin: 20px 0 18px; }
.r-rows { display: grid; }
.r-rows > div {
  display: flex; justify-content: space-between; align-items: baseline; gap: 12px;
  padding: 12px 0; border-top: 1px dashed rgba(31,28,25,.24); font-family: var(--mono); font-size: 14px;
}
.r-rows > div:last-child { border-bottom: 1px dashed rgba(31,28,25,.24); }
.r-rows span { color: rgba(31,28,25,.78); }
.r-rows b { font-weight: 600; color: #16130f; white-space: nowrap; }
.r-rows small { font-weight: 400; font-size: 11px; color: rgba(31,28,25,.6); }
.r-foot { display: flex; justify-content: space-between; gap: 10px; margin-top: 18px; font-family: var(--mono); font-size: 10px; letter-spacing: .08em; color: rgba(31,28,25,.56); }

/* ---------- white estimate invoice ---------- */
.invoice {
  position: absolute; transform-origin: center; overflow: hidden;
  background-color: #f8f7f3; color: #1b1917; border-radius: 14px; padding: 30px 32px 26px;
  box-shadow: 0 60px 100px -44px rgba(0,0,0,.88), 0 2px 0 rgba(255,255,255,.6) inset;
  background-image: radial-gradient(rgba(0,0,0,.04) 1px, transparent 1.2px); background-size: 11px 11px;
}
.i-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 14px; border-bottom: 1px solid rgba(28,26,24,.14); }
.i-brand { display: inline-flex; align-items: center; gap: 8px; font-family: var(--display); font-size: 21px; font-weight: 600; letter-spacing: -0.02em; }
.i-logo-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--orange); box-shadow: 0 0 0 4px rgba(255,102,0,.18); }
.i-k { font-family: var(--mono); font-size: 10.5px; letter-spacing: .12em; color: rgba(28,26,24,.62); white-space: nowrap; }
.i-main { display: grid; grid-template-columns: minmax(0, 1fr) 156px; gap: 20px; margin-top: 18px; align-items: start; }
.i-label { font-family: var(--mono); font-size: 10.5px; letter-spacing: .1em; color: rgba(28,26,24,.64); }
.i-price { font-family: var(--display); font-size: 62px; font-weight: 500; letter-spacing: -0.045em; line-height: 1; margin: 8px 0 16px; color: #15120f; }
.i-price small { font-family: var(--sans); font-size: 15px; font-weight: 400; letter-spacing: 0; color: rgba(28,26,24,.6); margin-left: 4px; }
.i-bars { display: grid; gap: 8px; }
.i-bars > div { display: grid; grid-template-columns: 62px minmax(0, 1fr) 30px; align-items: center; gap: 8px; font-family: var(--mono); font-size: 9.5px; letter-spacing: .06em; color: rgba(28,26,24,.68); }
.i-bars i { display: block; height: 6px; border-radius: 3px; background: var(--orange); }
.i-bars > div:nth-child(2) i { background: #1b1917; opacity: .82; }
.i-bars > div:nth-child(3) i { background: #1454ed; }
.i-bars b { font-weight: 500; text-align: right; color: #1b1917; }
.i-stamp {
  display: grid; gap: 4px; background: #201d1b; color: #f4f2ee; border-radius: 10px; padding: 14px 14px 13px;
  font-family: var(--mono); font-size: 10.5px; letter-spacing: .05em; box-shadow: 0 16px 26px -14px rgba(0,0,0,.55);
  transform: rotate(1.2deg);
}
.i-stamp-k { font-size: 9px; letter-spacing: .14em; color: #ff9a5c; margin-bottom: 4px; }
.i-stamp b { font-size: 13px; letter-spacing: .04em; color: #fff; }
.i-stamp span { color: rgba(244,242,238,.72); }
.i-stamp .i-stamp-r { margin-top: 7px; padding-top: 7px; border-top: 1px solid rgba(255,255,255,.16); color: #fff; }
.i-foot { display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-top: 20px; padding-top: 14px; border-top: 1px solid rgba(28,26,24,.14); }
.i-foot code { font-family: var(--mono); font-size: 12.5px; color: #1b1917; background: #fff; border: 1px solid rgba(28,26,24,.16); border-radius: 6px; padding: 7px 10px; }
.i-barcode { display: flex; align-items: flex-end; gap: 2.5px; height: 26px; }
.i-barcode i { display: block; width: 3px; background: #1b1917; border-radius: 1px; }

/* ---------- floating callouts ---------- */
.chip {
  position: absolute; display: inline-flex; align-items: center; gap: 9px; padding: 12px 15px; border-radius: 11px;
  background: rgba(24,22,21,.94); border: 1px solid rgba(255,255,255,.15); color: rgba(255,255,255,.92);
  font-family: var(--mono); font-size: 13px; letter-spacing: .06em; white-space: nowrap;
  box-shadow: 0 22px 38px -16px rgba(0,0,0,.85);
}
.chip .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.chip .dot-orange { background: #ff7a1a; box-shadow: 0 0 0 3px rgba(255,122,26,.24); }
.chip .dot-green { background: #3ddbb8; box-shadow: 0 0 0 3px rgba(61,219,184,.22); }
.coord { position: absolute; display: inline-flex; align-items: center; gap: 11px; font-family: var(--mono); font-size: 15px; color: rgba(255,255,255,.66); white-space: nowrap; }
.coord i { width: 9px; height: 9px; border-radius: 50%; background: #ff7a1a; box-shadow: 0 0 0 5px rgba(255,102,0,.2); flex: none; }

/* ---------- OG ---------- */
.og { width: 1200px; height: 630px; }
.og-top { position: absolute; left: 64px; top: 56px; display: flex; align-items: center; gap: 10px; font-family: var(--display); font-size: 23px; font-weight: 600; letter-spacing: -0.02em; }
.og-kicker { margin-left: 16px; font-family: var(--mono); font-size: 11px; letter-spacing: .12em; color: rgba(255,255,255,.5); font-weight: 400; }
.og h1 { position: absolute; left: 62px; top: 152px; margin: 0; font-family: var(--display); font-weight: 500; font-size: 68px; line-height: 0.98; letter-spacing: -0.04em; color: #fff; }
.og p { position: absolute; left: 64px; top: 312px; margin: 0; max-width: 430px; font-size: 18px; line-height: 1.5; color: rgba(255,255,255,.68); }
.og-cta { position: absolute; left: 64px; top: 444px; display: inline-flex; align-items: center; gap: 9px; height: 44px; padding: 0 20px; border-radius: 8px; background: var(--paper); color: #111010; font-size: 16px; font-weight: 600; }
.og-meta { position: absolute; left: 64px; top: 512px; font-family: var(--mono); font-size: 11px; letter-spacing: .12em; color: rgba(255,255,255,.42); }
.og-glow { position: absolute; right: -120px; top: 40px; width: 640px; height: 640px; background: radial-gradient(circle, rgba(255,102,0,.34), transparent 66%); filter: blur(20px); }
`;

// ---------------------------------------------------------------------------
// Fragments
// ---------------------------------------------------------------------------
const glyphs = `
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 8.6 4.7 4.7 0 0 0 7 18Z"/></svg>
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M5.5 11 12 17.5 18.5 11"/></svg>
  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>`;

const cloudMark = (width, strokeW) => `
  <svg class="c-mark" style="width:${width}px" viewBox="0 0 168 112" fill="none">
    <path d="M50 86h68a22 22 0 0 0 4.6-43.5A31 31 0 0 0 65.5 35 25 25 0 0 0 50 86Z" stroke="rgba(104,34,0,.62)" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M58 97h52" stroke="rgba(104,34,0,.62)" stroke-width="${strokeW}" stroke-linecap="round"/>
    <path d="M62 60l15-15 13 10 24-23" stroke="rgba(104,34,0,.62)" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="114" cy="32" r="${strokeW * 0.8}" fill="rgba(104,34,0,.62)"/>
  </svg>`;

const consoleHtml = ({ left, top, rotate = 0, scale = 1 }) => `
  <div class="console" style="left:${left}px;top:${top}px;transform:rotate(${rotate}deg) scale(${scale})">
    <div class="c-main">
      <div class="c-lid"></div>
      <div class="c-bar">
        <span><b>await</b> advisor.estimate({ users: 800, peak: 260 })</span>
        <span class="c-glyphs">${glyphs}</span>
      </div>
      <div class="c-body">
        ${cloudMark(236, 5)}
        <span class="c-cap">CLOUD FOR EVERY WORKLOAD</span>
      </div>
    </div>
    <div class="slab slab-cream">CLOUD FOR EVERY WORKLOAD</div>
    <div class="slab slab-sky">CLOUD FOR EVERY WORKLOAD</div>
  </div>`;

const brandTri = (size = 24) => `
  <svg width="${size}" height="${size}" viewBox="0 0 34 34" fill="none" style="flex:none">
    <path d="M17 3 31 28H22.5L17 17.5 11.5 28H3L17 3Z" fill="currentColor"/>
    <path d="M17 21.5 20.5 28h-7L17 21.5Z" fill="currentColor" opacity=".55"/>
  </svg>`;

const rateCardHtml = ({ left, top, width, rotate = 0 }) => `
  <div class="rate" style="left:${left}px;top:${top}px;width:${width}px;transform:rotate(${rotate}deg)">
    <div class="r-head">
      <span class="r-brand">${brandTri(22)}ABES Cloud</span>
      <span class="r-kicker">RATE CARD · 2026</span>
    </div>
    <h2>One rate card.<br>Five models.</h2>
    <div class="r-rows">
      <div><span>IaaS on-demand</span><b>₹4–16 <small>/ hr</small></b></div>
      <div><span>IaaS reserved</span><b>40% off <small>· 720 h</small></b></div>
      <div><span>PaaS</span><b>₹6 <small>/ hr · 150 req/s</small></b></div>
      <div><span>SaaS</span><b>₹150 <small>/ user / mo</small></b></div>
      <div><span>On-premise</span><b>₹2,40,000 <small>· 36 mo</small></b></div>
    </div>
    <div class="r-foot"><span>30-DAY MONTH · 720 H</span><span>src/config/params.ts</span></div>
  </div>`;

const barcode = (() => {
  const heights = [14, 24, 10, 26, 18, 12, 22, 16, 26, 9, 20, 14, 24, 11, 18, 26, 12, 20, 15, 24, 10, 18];
  return heights.map((h, i) => `<i style="height:${h}px;opacity:${i % 4 === 0 ? 0.9 : 0.55}"></i>`).join('');
})();

const invoiceHtml = ({ left, top, width, rotate = 0 }) => `
  <div class="invoice" style="left:${left}px;top:${top}px;width:${width}px;transform:rotate(${rotate}deg)">
    <div class="i-head">
      <span class="i-brand"><span class="i-logo-dot"></span>CloudWise</span>
      <span class="i-k">ESTIMATE · EST-0001</span>
    </div>
    <div class="i-main">
      <div>
        <div class="i-label">RECOMMENDED PLAN · PAAS · PUBLIC</div>
        <div class="i-price">₹7,810<small>/mo</small></div>
        <div class="i-bars">
          <div><span>COMPUTE</span><i style="width:72%"></i><b>72%</b></div>
          <div><span>STORAGE</span><i style="width:9%"></i><b>9%</b></div>
          <div><span>TRANSFER</span><i style="width:19%"></i><b>19%</b></div>
        </div>
      </div>
      <div class="i-stamp">
        <span class="i-stamp-k">SAVED SCENARIO</span>
        <b>800 USERS</b>
        <span>260 REQ/S PEAK</span>
        <span>PAAS · PUBLIC</span>
        <span class="i-stamp-r">REF · CW-0001</span>
      </div>
    </div>
    <div class="i-foot">
      <code>/scenario/k3x9a2q1</code>
      <div class="i-barcode">${barcode}</div>
    </div>
  </div>`;

const doc = (body) => `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE}/"><style>${css}</style></head><body>${body}</body></html>`;

// ---------------------------------------------------------------------------
// 1. control-and-scale.png — 1600 × 1000 collateral collage
// ---------------------------------------------------------------------------
const collage = `
<div class="stage dark-bg collage" style="width:1600px;height:1000px">
  <div class="floor"></div>
  <div class="dots"></div>
  <div class="hairline"></div>
  <span class="plus" style="left:36px;top:30px">+</span>
  <span class="plus" style="right:36px;top:30px">+</span>
  <span class="plus" style="left:36px;bottom:26px">+</span>
  <span class="plus" style="right:36px;bottom:26px">+</span>

  ${consoleHtml({ left: 104, top: 150, rotate: -5, scale: 1 })}
  ${rateCardHtml({ left: 1044, top: 62, width: 486, rotate: 5.5 })}
  ${invoiceHtml({ left: 548, top: 452, width: 566, rotate: 1.6 })}

  <div class="chip" style="left:46px;top:848px"><span class="dot dot-orange"></span>₹5,640 saved / mo</div>
  <div class="chip" style="right:44px;top:872px"><span class="dot dot-green"></span>POST /api/estimate → 200 OK</div>
  <div class="coord" style="left:56px;top:70px"><i></i><span>{0.6, 0.3}</span></div>
  <div class="coord" style="right:58px;top:28px"><i></i><span>{0.4, -0.2}</span></div>
</div>`;

// ---------------------------------------------------------------------------
// 2. rate-card.png — 960 × 720 flat-lay sheet
// ---------------------------------------------------------------------------
const rateSheet = `
<div class="stage dark-bg" style="width:960px;height:720px">
  <div class="floor"></div>
  <div class="dots"></div>
  <div class="hairline"></div>
  <div style="position:absolute;left:50%;top:50%;transform:translate(-64%,-46%) rotate(-6deg);width:420px;height:500px;border-radius:16px;background:#2b2825;border:1px solid rgba(255,255,255,.08);box-shadow:0 40px 80px -40px rgba(0,0,0,.8)"></div>
  ${rateCardHtml({ left: 248, top: 104, width: 490, rotate: -1.5 })}
  <div class="chip" style="left:44px;bottom:44px"><span class="dot dot-orange"></span>ONE CONFIG · FIVE MODELS</div>
  <div class="coord" style="right:46px;top:46px"><i></i><span>{0.3, 0.2}</span></div>
</div>`;

// ---------------------------------------------------------------------------
// 3. scenario-invoice.png — 960 × 720 flat-lay sheet
// ---------------------------------------------------------------------------
const invoiceSheet = `
<div class="stage dark-bg" style="width:960px;height:720px">
  <div class="floor"></div>
  <div class="dots"></div>
  <div class="hairline"></div>
  <div style="position:absolute;left:50%;top:50%;transform:translate(-40%,-52%) rotate(5deg);width:470px;height:340px;border-radius:16px;background:linear-gradient(180deg,#ff6d0d,#ff5c00);box-shadow:0 46px 90px -36px rgba(255,102,0,.5)"></div>
  ${invoiceHtml({ left: 196, top: 162, width: 610, rotate: -2.2 })}
  <div class="chip" style="right:42px;top:44px"><span class="dot dot-green"></span>SAVED · /scenario/k3x9a2q1</div>
  <div class="coord" style="left:46px;bottom:48px"><i></i><span>{0.2, 0.6}</span></div>
</div>`;

// ---------------------------------------------------------------------------
// 4. og-cloudwise.png — 1200 × 630 social card
// ---------------------------------------------------------------------------
const ogCard = `
<div class="stage dark-bg og">
  <div class="floor" style="bottom:-22%"></div>
  <div class="dots"></div>
  <div class="og-glow"></div>
  <div class="hairline"></div>
  <div class="og-top">
    <svg width="30" height="30" viewBox="0 0 150 112" fill="none"><path d="M38 88h74a24 24 0 0 0 5-47.4A34 34 0 0 0 55 34 27 27 0 0 0 38 88Z" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M47 100h56" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>
    CloudWise <span class="og-kicker">CLOUD SIZING &amp; COST ADVISOR</span>
  </div>
  <h1>Cloud sizing for<br>every workload.</h1>
  <p>Size a workload once. Price five cloud models, simulate elasticity hour by hour, and share the estimate as a link or PDF.</p>
  <div class="og-cta">Open advisor <span style="font-family:var(--mono);font-weight:400">→</span></div>
  <div class="og-meta">ADVISOR · HOW WE DECIDE · SCENARIOS · COMPARE · API</div>
  ${consoleHtml({ left: 676, top: 214, rotate: -4.5, scale: 0.62 })}
  <div class="coord" style="left:672px;top:92px;font-size:14px"><i></i><span>{0.4, -0.2}</span></div>
  <div class="coord" style="left:1126px;top:560px;font-size:14px;display:none"><i></i><span>{0.0, 0.7}</span></div>
</div>`;

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------
async function shot(target, name, width, height, html) {
  await target.setViewportSize({ width, height });
  await target.setContent(doc(html), { waitUntil: 'load' });
  await target.evaluate(async () => {
    await document.fonts.ready;
  });
  await target.waitForTimeout(260);
  await target.screenshot({ path: resolve(OUT, name), clip: { x: 0, y: 0, width, height } });
  console.log('wrote', name);
}

await shot(page, 'control-and-scale.png', 1600, 1000, collage);
await shot(page, 'rate-card.png', 960, 720, rateSheet);
await shot(page, 'scenario-invoice.png', 960, 720, invoiceSheet);
await shot(ogPage, 'og-cloudwise.png', 1200, 630, ogCard);

await browser.close();
