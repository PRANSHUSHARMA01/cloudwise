// CloudWise architecture figure — "The CloudWise sizing bench".
// An isometric working model of one Next.js deploy:
//   intake console (browser UI) -> conveyor + API gate -> advisor engine
//   (five rate rollers + selector carriage + cost dial + estimate tray)
//   -> Neon vault (Postgres), with a GitHub crate, sealed ENV canister
//   and the /health plaque (name, roll no, problem) on the plinth.
// Built with the anatomy kit (scripts/architecture/iso-kit.mjs).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const WIDTH = 1280;
const HEIGHT = 760;
const AZ = 38;
const EL = 27;

/* ---------------------------------------------------------------- geometry */
const PLINTH = { x: -352, y: -196, w: 704, d: 372, r: 20 };
const PLINTH_H = 18;
const FOOT_H = 6;
const FLOOR = -PLINTH_H - FOOT_H;

const CRATE = { x: -324, y: -168, w: 86, d: 60, r: 5 };
const CRATE_H = 44;
const CRATE_TOP = 44.8;

const ENV = [140, -170];

const INTAKE = { x: -326, y: 16, w: 140, d: 100, r: 9 };
const INTAKE_Z = 5;
const INTAKE_TOP = 36;
const CURVE = [8, 5, 4, 4, 5, 12, 30, 90, 180, 240, 260, 220, 160, 190, 230, 210, 150, 90, 70, 80, 60, 40, 20, 12];

const ENG_SUB = { x: -120, y: -100, w: 240, d: 180, r: 14 };
const ENG_FEET = 6;
const ENG_BASE_TOP = 20;
const ENG = { x: -98, y: -86, w: 196, d: 160, r: 10 };
const ENG_TOP = 74;
const DECK = { x: -92, y: -80, w: 184, d: 144, r: 6 };
const DECK_TOP = 77;

const DIAL = [-78, -64];
const DIAL_R = 24;
const DIAL_Z = 124;
const DIAL_TOP = 134;
const DIAL_SCALE = 25000; // full dial = ₹25,000/mo
const PAAS_MONTHLY = 7810; // estimate(DEFAULT_WORKLOAD).recommendation.recommendedPlan.monthly
const TARGET_TURN = PAAS_MONTHLY / DIAL_SCALE; // 0.3124 turn

const ROLL_Y = -46;
const ROLL_R = 11.5;
const ROLLERS = [-64, -32, 0, 32, 64];
const ROLL_LETTERS = ["I", "R", "P", "S", "O"];
const ROLL_TOP = 109;
const SEL_START = -64; // carriage reaches roller 0 at dx = 0
const PAAS_INDEX = 2;
const PAAS_DX = ROLLERS[PAAS_INDEX] - SEL_START; // 64

const HOPPER = [-66, 46];

const BELT = { x: -188, y: 92, w: 138, d: 14, r: 3 };
const BELT_TOP = 13;
const TOKEN_Y = 99;
const TOKEN_X0 = -178;
const TOKEN_X1 = -52;
const GATE = { x: -60, y: 90, w: 38, d: 22, r: 4 };
const GATE_TOP = 46;

const TRAY = { x: 14, y: 74, w: 74, d: 58, r: 6 };
const TRAY_TOP = 31;
const SHEET = { x: 20, y: 78, w: 62, d: 48, r: 2 };
const SHEET_OUT = 34;

const VAULT = [254, -14];
const V_R = 54;
const CRADLE = { x: 176, y: -92, w: 156, d: 156, r: 14 };
const CRADLE_TOP = 14;
const DRUM_TOP = 78;
const CAP_TOP = 86;
const HATCH_TOP = 88.4;

const BOX = { x: 150, y: 76, w: 26, d: 20, r: 4 };
const CABLE = [
  [103, 26, 44],
  [114, 26, 42],
  [122, 34, 8],
  [138, 58, 5],
  [149, 76, 6],
  [163, 86, 13.8],
];

const PLAQUE = { x: 92, y: 122, w: 180, d: 50, r: 6 };

const FIT_POINTS = [
  ...k.boxCorners(PLINTH, FLOOR, 0),
  [-324, -168, 48],
  [DIAL[0], DIAL[1], DIAL_TOP + 2],
  [VAULT[0], VAULT[1], 108],
  [VAULT[0] + 58, VAULT[1] - 58, 10],
  [VAULT[0] - 58, VAULT[1] + 58, 10],
  [INTAKE.x, INTAKE.y, INTAKE_TOP + 30],
];
const P = k.fitProjection(FIT_POINTS, WIDTH, HEIGHT, { pad: 40, azimuth: AZ, elevation: EL });

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const T = (transform, text, opts) => k.faceTextSvg(transform, text, opts);
const faceLine = (pts) => k.pathOf(pts.map((p) => at(p)));
const disk = (p, r, fill) => {
  const [x, y] = at(p);
  return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" fill="${fill}"/>`;
};

/* -------------------------------------------------------------------- CSS */
const CW_CSS = `
.iso{
  --anatomy-page:#111010; --anatomy-card:#151413; --anatomy-text:#b0aba5; --anatomy-strong:#f4f1ed; --anatomy-muted:#85807a;
  --anatomy-paper:#201d1b; --anatomy-face:#272322; --anatomy-top:#2d2826;
  --anatomy-shade-0:#141211; --anatomy-shade-1:#181514; --anatomy-shade-2:#1c1917; --anatomy-shade-3:#211d1b;
  --anatomy-lit-top:#ff8a2a; --anatomy-lit-shade:#d95c00;
  --anatomy-hi:#f2eee8; --anatomy-mid:#a9a29a; --anatomy-lo:#78716a; --anatomy-faint:#4d4640;
  --anatomy-lit:#ff8a2a; --anatomy-halo:#000000; --anatomy-halo-opacity:.85; --anatomy-dot:#efeae4;
  --anatomy-green:#6fe0a0;
}
.iso .cw-paper > .iso-top{fill:#ece6da}
.iso .cw-paper > .iso-shade{fill:#d8d0c1}
.iso .cw-paper > .iso-fill{fill:#d8d0c1}
.iso-plate{box-shadow:0 0 0 1px #2c2825}
.iso-face-text{font-family:ui-monospace,"JetBrains Mono",Menlo,Consolas,monospace}
`;

/* ---------------------------------------------------------------- plinth */
function plinth() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(PLINTH, FLOOR, 4, P)}"/>`);
  for (const [x, y] of k.corners(PLINTH, 32)) {
    out.push(S(k.cylinder(x, y, 11, FLOOR, 3, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 8, FLOOR + 3, -PLINTH_H - FLOOR - 3, P, 24), { tone: "lo", crease: "none" }));
  }
  out.push(S(k.slabOf(PLINTH, -PLINTH_H, PLINTH_H, P, 10, 1.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLINTH, 9), 0.05, P, 10), { tone: "faint" }));
  // corner screws and rivet line along the top rim
  const screws = k.corners(PLINTH, 17);
  out.push(D(screws.map(([x, y]) => at([x, y, 0.1])), { size: 0.55, tone: "mid" }));
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.4, 0.1, P, 16)).join(""), { tone: "faint" }));
  for (let i = 0; i < 14; i++) {
    out.push(D([at([-310 + i * 48, 178, 0.1])], { size: 0.4, tone: "lo" }));
  }
  // ruler strip along the front-left edge
  const strip = { x: -330, y: 164, w: 356, d: 7, r: 1.5 };
  out.push(S(k.slabOf(strip, 0, 0.7, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(-326, 22, 4, 5, 165.2, 0.75, [2.2, 4.2], P, "x");
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.7]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.7])], { size: 0.45, tone: "mid" }));
  // engraved plinth faces
  out.push(T(k.sideMatrix([-336, PLINTH.y + PLINTH.d], -5.5, P, "left"), "CLOUDWISE", { size: 12.5, tone: "hi" }));
  out.push(T(k.sideMatrix([-336, PLINTH.y + PLINTH.d], -16.5, P, "left"), "SIZING BENCH · ONE NEXT.JS DEPLOY · VERCEL HOBBY", { size: 5.2, tone: "mid" }));
  out.push(T(k.sideMatrix([PLINTH.x + PLINTH.w, 166], -5.5, P, "right"), "UI + API + /HEALTH", { size: 8.6, tone: "hi" }));
  out.push(T(k.sideMatrix([PLINTH.x + PLINTH.w, 166], -16.5, P, "right"), "SERVERLESS ROUTES · NEON POOL · NODE 22", { size: 5.2, tone: "mid" }));
  return out.join("");
}

/* ------------------------------------------------------ GitHub + ENV */
function crate() {
  const out = [];
  const x = CRATE.x;
  const y = CRATE.y;
  const w = CRATE.w;
  const d = CRATE.d;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 2, y: y - 2, w: w + 4, d: d + 4, r: 6 }, 0, 0.1, P)}" style="filter:blur(6px);opacity:.5"/>`);
  out.push(S(k.slabOf(CRATE, 0, CRATE_H, P, 5, 1.4), { tone: "hi", crease: "lo" }));
  // straps wrap over the top and down the sides
  for (const sx of [x + 8, x + w - 15]) {
    out.push(S(k.slabOf({ x: sx, y: y - 1, w: 7, d: d + 2, r: 1 }, 0, CRATE_H + 1.6, P, 3, 0.4), { tone: "mid" }));
    out.push(D([at([sx + 3.5, y + 8, CRATE_H + 1.7]), at([sx + 3.5, y + d - 8, CRATE_H + 1.7])], { size: 0.45, tone: "hi" }));
  }
  // shipping label on the top, between the straps
  const label = { x: x + 22, y: y + 11, w: 46, d: 32, r: 1.8 };
  out.push(S(k.slabOf(label, CRATE_H, CRATE_TOP - CRATE_H, P, 3, 0.3), { tone: "mid" }));
  const bar = k.topTicks(label.x + 4, label.x + label.w - 4, 2.1, 3, label.y + 4, CRATE_TOP + 0.05, [2.4, 5.6], P, "x");
  out.push(L(bar.minor, { tone: "mid" }), L(bar.major, { tone: "hi" }));
  out.push(T(k.topMatrix([label.x + 3.8, label.y + label.d - 4.4], CRATE_TOP + 0.05, P, "x"), "GITHUB · MAIN", { size: 4.8, tone: "hi" }));
  out.push(T(k.topMatrix([label.x + 3.8, label.y + label.d - 11], CRATE_TOP + 0.05, P, "x"), "DEPLOY", { size: 3.6, tone: "mid" }));
  out.push(D(k.corners(CRATE, 5).map(([cx, cy]) => at([cx, cy, CRATE_H])), { size: 0.5, tone: "mid" }));
  // deploy cable: crate -> engine sub-base
  const from = at([x + w - 2, y + 26, 38]);
  const to = at([-108, -100, ENG_BASE_TOP]);
  const via = [[-222, -142, 30], [-194, -134, 8], [-162, -126, 6], [-130, -114, 9]].map(at);
  out.push(k.wireSvg(from, to, { via, tone: "hi", ends: "both", size: 1.6 }));
  return out.join("");
}

function canister() {
  const out = [];
  const [x, y] = ENV;
  out.push(S(k.cylinder(x, y, 16, 0, 2.5, P, 36), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, 15, 2.5, 29.5, P, 44, 0.8), { tone: "hi", crease: "lo" }));
  out.push(S(k.cylinder(x, y, 16.4, 14, 5, P, 44, 0.5), { tone: "mid" }));
  out.push(L(k.sideArc(x, y, 16.4, 14, P, 24), { tone: "faint" }));
  // floor caption beside the canister
  out.push(T(k.topMatrix([x + 28, y + 2], 0.14, P, "x"), "ENV · SEALED VARS", { size: 5, tone: "mid" }));
  out.push(S(k.cylinder(x, y, 17, 32, 7, P, 44, 0.8), { tone: "mid" }));
  out.push(L(k.knurl(x, y, 17, 34, 38.4, 44, P, 0.5), { tone: "lo" }));
  out.push(L(k.ring(x, y, 10, 39.1, P, 32), { tone: "lo" }));
  out.push(D([at([x, y, 39.2])], { size: 0.6, tone: "mid" }));
  out.push(T(k.topMatrix([x, y + 2.6], 39.1, P, "x"), "ENV", { size: 7.2, tone: "hi", anchor: "middle" }));
  out.push(T(k.topMatrix([x, y + 8.2], 39.1, P, "x"), "SEALED", { size: 3.1, tone: "lo", anchor: "middle" }));
  // sealed pin
  out.push(S(k.cylinder(x + 10, y + 8, 2.6, 39, 4, P, 14), { tone: "mid" }));
  return out.join("");
}

/* ------------------------------------------------------------ intake console */
function intake() {
  const out = [];
  const x = INTAKE.x;
  const y = INTAKE.y;
  const w = INTAKE.w;
  const d = INTAKE.d;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 3, y: y - 3, w: w + 6, d: d + 6, r: 10 }, 0, 0.1, P)}" style="filter:blur(6px);opacity:.55"/>`);
  for (const [fx, fy] of k.corners({ x, y, w, d }, 13)) {
    out.push(S(k.cylinder(fx, fy, 4.4, 0, 2.2, P, 16), { tone: "lo" }));
  }
  out.push(S(k.slabOf({ x: x + 3, y: y + 3, w: w - 6, d: d - 6, r: 6 }, 0, INTAKE_Z + 2, P, 5, 0.5), { tone: "lo" }));
  out.push(S(k.slabOf(INTAKE, INTAKE_Z + 2, INTAKE_TOP - INTAKE_Z - 2, P, 5, 1.4), { tone: "hi", crease: "lo" }));
  // deck inlay
  const deck = { x: x + 6, y: y + 6, w: w - 12, d: d - 12, r: 5 };
  out.push(L(k.planOutline(deck, INTAKE_TOP + 0.05, P, 5), { tone: "faint" }));
  // 24-hour traffic bars
  const barY = y + 14;
  const usable = 118;
  const slot = usable / 24;
  CURVE.forEach((v, i) => {
    const h = 3.2 + (v / 260) * 25;
    const plan = { x: x + 11 + i * slot, y: barY, w: slot - 1.7, d: 24, r: 0.7 };
    const peak = v === 260;
    out.push(S(k.slabOf(plan, INTAKE_TOP, h, P, 2, 0.4), { tone: "hi", crease: "lo", lit: peak }));
    if (i % 2 === 0) out.push(T(k.topMatrix([plan.x + (slot - 1.7) / 2, barY - 2.6], INTAKE_TOP + 0.05, P, "x"), String(i).padStart(2, "0"), { size: 2.5, tone: "faint", anchor: "middle" }));
  });
  // rule under the bars
  out.push(L(k.lineOnTop([x + 10, barY + 28.5], [x + w - 10, barY + 28.5], INTAKE_TOP + 0.05, P), { tone: "lo" }));
  out.push(T(k.topMatrix([x + 11, barY + 35.5], INTAKE_TOP + 0.05, P, "x"), "24 H TRAFFIC · 260 REQ/S PEAK", { size: 4.1, tone: "mid" }));
  // template keys
  const keys = [[-314, 76], [-301, 76], [-288, 76], [-314, 89], [-301, 89], [-288, 89]];
  keys.forEach(([kx, ky], i) => {
    out.push(S(k.slabOf({ x: kx, y: ky, w: 10, d: 9, r: 1.8 }, INTAKE_TOP, 2.4, P, 3, 0.4), { tone: "hi", crease: "lo" }));
    out.push(D([at([kx + 5, ky + 4.5, INTAKE_TOP + 2.5])], { size: 0.38, tone: i === 0 ? "hi" : "lo" }));
  });
  // lit Estimate key
  out.push(S(k.slabOf({ x: -262, y: 84, w: 34, d: 11, r: 2.6 }, INTAKE_TOP, 3.4, P, 3, 0.5), { tone: "hi", lit: true }));
  out.push(T(k.topMatrix([-258, 91.8], INTAKE_TOP + 3.5, P, "x"), "ESTIMATE", { size: 4.3, tone: "hi" }));
  // template knob
  const knob = [-284, 100];
  out.push(S(k.cylinder(knob[0], knob[1], 7.4, INTAKE_TOP, 4.6, P, 36, 0.6), { tone: "mid" }));
  out.push(S(k.cylinder(knob[0], knob[1], 5, INTAKE_TOP + 4.6, 2.2, P, 28, 0.4), { tone: "hi" }));
  out.push(L(k.knurl(knob[0], knob[1], 7.4, INTAKE_TOP + 0.6, INTAKE_TOP + 4.4, 34, P, 0.5), { tone: "lo" }));
  out.push(L(k.lineOnTop([knob[0], knob[1]], [knob[0] + 4.6, knob[1]], INTAKE_TOP + 6.9, P), { tone: "hi" }));
  // status LEDs beside the knob
  out.push(D([at([-263, 100, INTAKE_TOP + 0.05]), at([-257, 100, INTAKE_TOP + 0.05]), at([-251, 100, INTAKE_TOP + 0.05])], { size: 0.55, tone: "mid" }));
  // front-left face: panel seam, rivets, label plate
  out.push(L(faceLine([[x + 6, y + d, INTAKE_Z + 6], [x + w - 6, y + d, INTAKE_Z + 6], [x + w - 6, y + d, INTAKE_TOP - 5], [x + 6, y + d, INTAKE_TOP - 5], [x + 6, y + d, INTAKE_Z + 6]]), { tone: "faint" }));
  out.push(D([[x + 10, y + d, INTAKE_TOP - 9], [x + w - 10, y + d, INTAKE_TOP - 9], [x + 10, y + d, INTAKE_Z + 10], [x + w - 10, y + d, INTAKE_Z + 10]].map(at), { size: 0.45, tone: "lo" }));
  const plate = { x: x + 12, y: y + d, w: w - 24, d: 3.6, r: 1.8 };
  out.push(S(k.slabOf(plate, 12, 11, P, 3, 0.4), { tone: "mid" }));
  out.push(T(k.sideMatrix([plate.x + 4, plate.y + plate.d], 21.2, P, "left"), "01 · INTAKE", { size: 8, tone: "hi" }));
  out.push(T(k.sideMatrix([plate.x + 64, plate.y + plate.d], 21.2, P, "left"), "BROWSER", { size: 5.2, tone: "mid" }));
  return out.join("");
}

/* ---------------------------------------------------------- advisor engine */
function engineHousing() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: ENG_SUB.x - 4, y: ENG_SUB.y - 4, w: ENG_SUB.w + 8, d: ENG_SUB.d + 8, r: 16 }, 0, 0.1, P)}" style="filter:blur(7px);opacity:.6"/>`);
  for (const [fx, fy] of k.corners(ENG_SUB, 20)) {
    out.push(S(k.cylinder(fx, fy, 10, 0, 3, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(fx, fy, 7.4, 3, ENG_FEET - 3, P, 24), { tone: "lo", crease: "none" }));
  }
  out.push(S(k.slabOf(ENG_SUB, ENG_FEET, ENG_BASE_TOP - ENG_FEET, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(ENG_SUB, 7), ENG_BASE_TOP + 0.05, P, 8), { tone: "faint" }));
  // intake slot in the sub-base flank (request enters from the gate)
  out.push(S(k.slabOf({ x: -46, y: ENG_SUB.y + ENG_SUB.d, w: 22, d: 2.4, r: 1.2 }, 9, 5, P, 3), { tone: "lo" }));
  // housing
  out.push(S(k.slabOf(ENG, ENG_BASE_TOP, ENG_TOP - ENG_BASE_TOP, P, 8, 1.6), { tone: "hi", crease: "lo" }));
  out.push(S(k.slabOf(DECK, ENG_TOP, DECK_TOP - ENG_TOP, P, 6, 0.8), { tone: "mid" }));
  out.push(D(k.corners(DECK, 7).map(([dx, dy]) => at([dx, dy, DECK_TOP])), { size: 0.5, tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(DECK, 2.4), DECK_TOP + 0.05, P, 6), { tone: "faint" }));
  // front-left face: seams and rivets
  const fy = ENG.y + ENG.d;
  out.push(L(faceLine([[ENG.x + 8, fy, ENG_TOP - 10], [ENG.x + ENG.w - 8, fy, ENG_TOP - 10]]), { tone: "faint" }));
  out.push(L(faceLine([[ENG.x + 8, fy, ENG_BASE_TOP + 6], [ENG.x + 8, fy, ENG_TOP - 10]]), { tone: "faint" }));
  out.push(L(faceLine([[ENG.x + ENG.w - 8, fy, ENG_BASE_TOP + 6], [ENG.x + ENG.w - 8, fy, ENG_TOP - 10]]), { tone: "faint" }));
  out.push(D([[-86, fy, 60], [86, fy, 60], [-86, fy, 28], [86, fy, 28], [0, fy, 24], [0, fy, 68]].map(at), { size: 0.45, tone: "lo" }));
  // right-face vent slots (behind the tray)
  for (let i = 0; i < 5; i++) {
    out.push(L(faceLine([[ENG.x + ENG.w, -72 + i * 9, 30], [ENG.x + ENG.w, -66 + i * 9, 30], [ENG.x + ENG.w, -66 + i * 9, 56], [ENG.x + ENG.w, -72 + i * 9, 56], [ENG.x + ENG.w, -72 + i * 9, 30]]), { tone: "faint" }));
  }
  // label plate
  const plate = { x: 2, y: fy, w: 96, d: 3.8, r: 2 };
  out.push(S(k.slabOf(plate, 44, 14, P, 3, 0.4), { tone: "mid" }));
  out.push(T(k.sideMatrix([plate.x + 4.5, plate.y + plate.d], 54.2, P, "left"), "ADVISOR ENGINE", { size: 8.6, tone: "hi" }));
  out.push(T(k.sideMatrix([plate.x + 4.5, plate.y + plate.d], 47.4, P, "left"), "PURE TS · 5 MODELS", { size: 4.6, tone: "mid" }));
  // cable port flange on the right face
  out.push(S(k.slabOf({ x: ENG.x + ENG.w, y: 18, w: 5, d: 16, r: 3 }, 36, 16, P, 3, 0.6), { tone: "mid" }));
  out.push(D([at(CABLE[0]), at([ENG.x + ENG.w + 2.5, 26, 39]), at([ENG.x + ENG.w + 2.5, 26, 49])], { size: 0.45, tone: "lo" }));
  return out.join("");
}

function needleAt(turn) {
  const angle = turn * Math.PI * 2;
  const [x, y] = DIAL;
  return k.lineOnTop(
    [x - Math.sin(angle) * 3.6, y + Math.cos(angle) * 3.6],
    [x + Math.sin(angle) * (DIAL_R - 5), y - Math.cos(angle) * (DIAL_R - 5)],
    DIAL_TOP + 0.3,
    P
  );
}

function dial() {
  const out = [];
  const [x, y] = DIAL;
  out.push(S(k.cylinder(x, y, 7, DECK_TOP, 5, P, 28), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 3.6, DECK_TOP + 5, DIAL_Z - DECK_TOP - 5, P, 20), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, y, 5.4, 99, 4, P, 24, 0.4), { tone: "mid" }));
  out.push(L(k.sideArc(x, y, 3.6, 90, P, 14), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, DIAL_R, DIAL_Z, DIAL_TOP - DIAL_Z, P, 64, 1), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, DIAL_R, DIAL_TOP - 4.2, DIAL_TOP, 80, P, 0.4), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, DIAL_R - 0.6, DIAL_TOP - 4.4, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, DIAL_R - 2.4, DIAL_TOP, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, DIAL_R - 3.2, 40, 5, DIAL_TOP, [1.3, 3.2], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.ring(x, y, 2.2, DIAL_TOP + 0.1, P, 20), { tone: "mid" }));
  out.push(T(k.topMatrix([x, y + 15.2], DIAL_TOP + 0.05, P, "x"), "COST ₹/MO", { size: 4.1, tone: "hi", anchor: "middle" }));
  out.push(T(k.topMatrix([x, y + 20.8], DIAL_TOP + 0.05, P, "x"), "FULL 25K", { size: 3.3, tone: "mid", anchor: "middle" }));
  return out.join("");
}

function rollers() {
  const out = [];
  ROLLERS.forEach((cx, i) => {
    out.push(S(k.cylinder(cx, ROLL_Y, ROLL_R, DECK_TOP, ROLL_TOP - DECK_TOP, P, 44, 1), { tone: "hi", crease: "lo" }));
    out.push(L(k.knurl(cx, ROLL_Y, ROLL_R, ROLL_TOP - 8, ROLL_TOP, 28, P, 0.7), { tone: "lo" }));
    out.push(L(k.sideArc(cx, ROLL_Y, ROLL_R, ROLL_TOP - 8.4, P, 28), { tone: "faint" }));
    out.push(L(k.ring(cx, ROLL_Y, 7.2, ROLL_TOP + 0.05, P, 28), { tone: i === PAAS_INDEX ? "lit" : "lo" }));
    out.push(T(k.topMatrix([cx, ROLL_Y + 2.6], ROLL_TOP + 0.08, P, "x"), ROLL_LETTERS[i], { size: 7.2, tone: "hi", anchor: "middle" }));
  });
  // rack rails
  out.push(S(k.slabOf({ x: -82, y: ROLL_Y - 19, w: 164, d: 5, r: 2 }, DECK_TOP, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.slabOf({ x: -82, y: ROLL_Y + 14, w: 164, d: 5, r: 2 }, DECK_TOP, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(D([-74, -40, -8, 24, 56].flatMap((dx) => [at([dx, ROLL_Y - 16.5, DECK_TOP + 5]), at([dx, ROLL_Y + 16.5, DECK_TOP + 5])]), { size: 0.4, tone: "lo" }));
  return out.join("");
}

function gantry() {
  const out = [];
  for (const px of [-94, 78]) {
    out.push(S(k.slabOf({ x: px, y: ROLL_Y - 7, w: 8, d: 14, r: 2 }, DECK_TOP, 42, P, 3, 0.6), { tone: "mid" }));
    out.push(D([at([px + 4, ROLL_Y, DECK_TOP + 42.05])], { size: 0.5, tone: "hi" }));
    out.push(S(k.cylinder(px + 4, ROLL_Y + 8, 3.4, DECK_TOP, 5, P, 18), { tone: "mid" }));
  }
  out.push(S(k.slabOf({ x: -96, y: ROLL_Y - 4, w: 188, d: 8, r: 2 }, 117, 7, P, 3, 0.8), { tone: "mid" }));
  out.push(L(k.lineOnTop([-88, ROLL_Y], [88, ROLL_Y], 124.05, P), { tone: "lo" }));
  const marks = k.topTicks(-90, 90, 6, 5, ROLL_Y - 3.2, 124.05, [1.6, 3], P, "x");
  out.push(L(marks.minor, { tone: "faint" }), L(marks.major, { tone: "lo" }));
  return out.join("");
}

function selector() {
  // Drawn at roller 0; the live script slides the group to PAAS_DX.
  const cx = SEL_START;
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: cx - 11, y: ROLL_Y - 12, w: 22, d: 24, r: 4 }, 124, 0.1, P)}" style="filter:blur(5px);opacity:.5"/>`);
  out.push(S(k.slabOf({ x: cx - 9.5, y: ROLL_Y - 9.5, w: 19, d: 19, r: 3.4 }, 124, 7.5, P, 4, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.planOutline({ x: cx - 5.6, y: ROLL_Y - 5.6, w: 11.2, d: 11.2, r: 2 }, 131.6, P, 4), { tone: "lo" }));
  out.push(S(k.cylinder(cx, ROLL_Y, 3.4, 112, 12, P, 18, 0.5), { tone: "hi", lit: true }));
  out.push(S(k.cylinder(cx, ROLL_Y, 1.9, 110, 2, P, 14), { tone: "hi", lit: true, crease: "none" }));
  out.push(D([at([cx, ROLL_Y, 131.8])], { size: 0.6, tone: "hi" }));
  return out.join("");
}

function hopper() {
  const out = [];
  const [x, y] = HOPPER;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 10, y: y - 10, w: 20, d: 20, r: 9 }, DECK_TOP, 0.1, P)}" style="filter:blur(5px);opacity:.5"/>`);
  out.push(S(k.cylinder(x, y, 5.4, DECK_TOP, 8, P, 28, 0.6), { tone: "mid" }));
  out.push(L(k.sideArc(x, y, 5.4, DECK_TOP + 3.4, P, 16), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, 11.5, DECK_TOP + 8, 6, P, 36, 0.8), { tone: "hi", crease: "lo" }));
  out.push(S(k.cylinder(x, y, 8.6, DECK_TOP + 14, 0.5, P, 32), { tone: "lo", crease: "lo" }));
  // a plain-English slip fed into the funnel
  out.push(S(k.slabOf({ x: x - 4.4, y: y - 22, w: 8.8, d: 22, r: 1 }, DECK_TOP + 13.5, 0.9, P, 2, 0.2), { tone: "hi", className: "cw-paper" }));
  out.push(L(k.lineOnTop([x - 1.8, y - 16], [x - 1.8, y - 5], DECK_TOP + 14.5, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([x + 1.4, y - 16], [x + 1.4, y - 8], DECK_TOP + 14.5, P), { tone: "lo" }));
  return out.join("");
}

function gate() {
  const out = [];
  const x = GATE.x;
  const y = GATE.y;
  const w = GATE.w;
  const d = GATE.d;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 3, y: y - 3, w: w + 6, d: d + 6, r: 6 }, 0, 0.1, P)}" style="filter:blur(6px);opacity:.55"/>`);
  for (const [fx, fy] of k.corners({ x, y, w, d }, 7)) {
    out.push(S(k.cylinder(fx, fy, 4, 0, 2, P, 16), { tone: "lo" }));
  }
  out.push(S(k.slabOf({ x: x + 2, y: y + 2, w: w - 4, d: d - 4, r: 5 }, 1, 4, P, 4, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(GATE, 5, GATE_TOP - 5, P, 5, 1.4), { tone: "mid", crease: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(GATE, 4.5), GATE_TOP + 0.05, P, 5), { tone: "faint" }));
  out.push(D(k.corners(GATE, 8).map(([cx, cy]) => at([cx, cy, GATE_TOP])), { size: 0.45, tone: "hi" }));
  // dark slot on the front face
  const fy = y + d;
  out.push(S(k.slabOf({ x: x + 7, y: fy, w: w - 14, d: 2.4, r: 2.4 }, 12, 14, P, 4, 0.6), { tone: "lo", crease: "lo" }));
  out.push(L(faceLine([[x + 10, fy + 2.4, 25], [x + w - 10, fy + 2.4, 25]]), { tone: "faint" }));
  out.push(T(k.sideMatrix([x + 6, fy + 2.4], 17, P, "left"), "/api/estimate", { size: 5.2, tone: "hi" }));
  out.push(T(k.sideMatrix([x + 3, GATE.y], GATE_TOP - 4.6, P, "left"), "API GATE", { size: 7.2, tone: "hi" }));
  return out.join("");
}

function beltAndToken() {
  const out = [];
  // belt conveyor from the intake console to the API gate
  for (const lx of [-150, -112, -82]) {
    out.push(S(k.cylinder(lx, BELT.y + BELT.d / 2, 3, 0, 6, P, 16), { tone: "lo" }));
  }
  out.push(S(k.slabOf(BELT, 6, BELT_TOP - 6, P, 4, 0.8), { tone: "mid" }));
  out.push(L(k.lineOnTop([BELT.x + 4, BELT.y + BELT.d / 2], [BELT.x + BELT.w - 4, BELT.y + BELT.d / 2], BELT_TOP + 0.05, P), { tone: "lo" }));
  for (let i = 0; i < 15; i++) out.push(D([at([BELT.x + 8 + i * 9, BELT.y + 3, BELT_TOP + 0.08])], { size: 0.34, tone: "lo" }));
  out.push(S(k.slabOf({ x: BELT.x, y: BELT.y - 1.8, w: BELT.w, d: 2.4, r: 1 }, 6, 9.4, P, 2, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf({ x: BELT.x, y: BELT.y + BELT.d - 0.6, w: BELT.w, d: 2.4, r: 1 }, 6, 9.4, P, 2, 0.3), { tone: "mid" }));
  // the request token (slid by JS)
  const token = [];
  token.push(S(k.cylinder(TOKEN_X0, TOKEN_Y, 6.4, BELT_TOP, 7, P, 28, 0.8), { tone: "hi", lit: true }));
  token.push(L(k.ring(TOKEN_X0, TOKEN_Y, 3.4, BELT_TOP + 7.05, P, 20), { tone: "hi" }));
  token.push(L(k.ring(TOKEN_X0, TOKEN_Y, 6.4, BELT_TOP + 7.05, P, 28), { tone: "hi" }));
  out.push(`<g data-part="token">${token.join("")}</g>`);
  return out.join("");
}

function trayAndSheet() {
  const out = [];
  // brackets under the tray
  for (const bx of [22, 68]) {
    out.push(S(k.slabOf({ x: bx, y: ENG.y + ENG.d, w: 9, d: 26, r: 2 }, 17, 9, P, 3, 0.5), { tone: "mid" }));
  }
  out.push(S(k.slabOf(TRAY, 26, TRAY_TOP - 26, P, 5, 1), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(TRAY, 3), TRAY_TOP + 0.05, P, 5), { tone: "faint" }));
  out.push(D(k.corners(TRAY, 6).map(([cx, cy]) => at([cx, cy, TRAY_TOP])), { size: 0.4, tone: "lo" }));
  out.push(T(k.topMatrix([TRAY.x + 6, TRAY.y + TRAY.d - 4], TRAY_TOP + 0.05, P, "x"), "ESTIMATE · PDF · JSON", { size: 4, tone: "mid" }));
  // paper sheet group (slid along +y by JS)
  const sheet = [];
  sheet.push(`<path class="iso-halo" d="${k.haloOf(SHEET, TRAY_TOP + 0.2, 1.2, P)}" style="filter:blur(3px);opacity:.45"/>`);
  sheet.push(S(k.slabOf(SHEET, TRAY_TOP + 0.3, 1.1, P, 2, 0.3), { tone: "hi", className: "cw-paper", crease: "lo" }));
  sheet.push(L(k.lineOnTop([SHEET.x + 5, SHEET.y + 7], [SHEET.x + 33, SHEET.y + 7], TRAY_TOP + 1.45, P), { tone: "mid" }));
  sheet.push(L(k.lineOnTop([SHEET.x + 5, SHEET.y + 13], [SHEET.x + 54, SHEET.y + 13], TRAY_TOP + 1.45, P), { tone: "lo" }));
  sheet.push(L(k.lineOnTop([SHEET.x + 5, SHEET.y + 18], [SHEET.x + 47, SHEET.y + 18], TRAY_TOP + 1.45, P), { tone: "lo" }));
  sheet.push(L(k.lineOnTop([SHEET.x + 5, SHEET.y + 23], [SHEET.x + 50, SHEET.y + 23], TRAY_TOP + 1.45, P), { tone: "lo" }));
  sheet.push(L(k.lineOnTop([SHEET.x + 5, SHEET.y + 29], [SHEET.x + 40, SHEET.y + 29], TRAY_TOP + 1.45, P), { tone: "lo" }));
  sheet.push(T(k.topMatrix([SHEET.x + 5, SHEET.y + 36.5], TRAY_TOP + 1.5, P, "x"), "PAAS · PUBLIC", { size: 4.9, tone: "hi" }));
  sheet.push(T(k.topMatrix([SHEET.x + 5, SHEET.y + 44.5], TRAY_TOP + 1.5, P, "x"), "₹7,810 / MO", { size: 5.8, tone: "hi" }));
  sheet.push(disk([SHEET.x + 53, SHEET.y + 7.4, TRAY_TOP + 1.5], 4.2, "var(--anatomy-lit)"));
  sheet.push(`<circle cx="${at([SHEET.x + 53, SHEET.y + 7.4, TRAY_TOP + 1.5])[0].toFixed(2)}" cy="${at([SHEET.x + 53, SHEET.y + 7.4, TRAY_TOP + 1.5])[1].toFixed(2)}" r="4.2" fill="none" stroke="var(--anatomy-hi)" stroke-width=".6"/>`);
  out.push(`<g data-part="sheet">${sheet.join("")}</g>`);
  return out.join("");
}

/* ------------------------------------------------------------- Neon vault */
function cableAndBox() {
  const out = [];
  const from = at(CABLE[0]);
  const to = at(CABLE[CABLE.length - 1]);
  const via = CABLE.slice(1, -1).map(at);
  out.push(k.wireSvg(from, to, { via, tone: "lit", ends: "both", size: 1.7 }));
  out.push(`<circle data-part="pulse" cx="${from[0].toFixed(2)}" cy="${from[1].toFixed(2)}" r="3.8" fill="var(--anatomy-lit)" stroke="var(--anatomy-top)" stroke-width="1" opacity="0"/>`);
  // floor junction box against the cradle
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: BOX.x - 2, y: BOX.y - 2, w: BOX.w + 4, d: BOX.d + 4, r: 5 }, 0, 0.1, P)}" style="filter:blur(5px);opacity:.55"/>`);
  out.push(S(k.slabOf(BOX, 0, 10, P, 4, 1), { tone: "mid", crease: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(BOX, 3), 10.05, P, 4), { tone: "faint" }));
  out.push(D(k.corners(BOX, 5.5).map(([cx, cy]) => at([cx, cy, 10])), { size: 0.4, tone: "hi" }));
  out.push(S(k.cylinder(163, 86, 5.6, 10, 3.8, P, 24, 0.5), { tone: "hi" }));
  out.push(L(k.ring(163, 86, 2.6, 13.9, P, 18), { tone: "lo" }));
  return out.join("");
}

function vault() {
  const out = [];
  const [cx, cy] = VAULT;
  out.push(`<path class="iso-halo" d="${k.haloOf(CRADLE, 0, 0.1, P)}" style="filter:blur(7px);opacity:.65"/>`);
  for (const [fx, fy] of k.corners(CRADLE, 18)) {
    out.push(S(k.cylinder(fx, fy, 9, 0, 4, P, 24), { tone: "lo" }));
  }
  out.push(S(k.slabOf(CRADLE, 4, CRADLE_TOP - 4, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(CRADLE, 7), CRADLE_TOP + 0.05, P, 8), { tone: "faint" }));
  // label plate on the cradle's front-left face
  const plate = { x: 190, y: CRADLE.y + CRADLE.d, w: 128, d: 4, r: 2 };
  out.push(S(k.slabOf(plate, 1, 12, P, 3, 0.4), { tone: "mid" }));
  out.push(T(k.sideMatrix([plate.x + 5, plate.y + plate.d], 10.2, P, "left"), "NEON · SCENARIOS", { size: 7.8, tone: "hi" }));
  out.push(T(k.sideMatrix([plate.x + 5, plate.y + plate.d], 4.6, P, "left"), "/api/scenarios · POSTGRES", { size: 4.3, tone: "mid" }));
  // drum
  out.push(S(k.cylinder(cx, cy, V_R, CRADLE_TOP, DRUM_TOP - CRADLE_TOP, P, 64, 1.8), { tone: "hi", crease: "lo" }));
  for (const [bz, bh] of [[26, 7], [56, 7]]) {
    out.push(S(k.cylinder(cx, cy, V_R + 3, bz, bh, P, 64, 0.8), { tone: "mid", crease: "lo" }));
    out.push(L(k.sideArc(cx, cy, V_R + 3, bz + 0.8, P, 48), { tone: "lo" }));
  }
  out.push(L(k.sideArc(cx, cy, V_R, CRADLE_TOP + 4, P, 48), { tone: "faint" }));
  // top cap
  out.push(S(k.cylinder(cx, cy, 45, DRUM_TOP, CAP_TOP - DRUM_TOP, P, 56, 1.4), { tone: "hi", crease: "lo" }));
  out.push(L(k.ring(cx, cy, 38, CAP_TOP + 0.05, P, 56), { tone: "lo" }));
  const capBolts = Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    return at([cx + 34.5 * Math.cos(a), cy + 34.5 * Math.sin(a), CAP_TOP + 0.08]);
  });
  out.push(D(capBolts, { size: 0.5, tone: "mid" }));
  // manhole hatch
  out.push(S(k.cylinder(cx, cy, 21.5, CAP_TOP, 2.4, P, 48, 0.6), { tone: "mid", crease: "lo" }));
  const hatchBolts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return at([cx + 25.5 * Math.cos(a), cy + 25.5 * Math.sin(a), CAP_TOP + 0.12]);
  });
  out.push(D(hatchBolts, { size: 0.55, tone: "hi" }));
  out.push(L(k.ring(cx, cy, 17.4, HATCH_TOP + 0.05, P, 44), { tone: "lo" }));
  // handwheel
  out.push(S(k.cylinder(cx, cy, 5.4, HATCH_TOP, 8.6, P, 28, 0.8), { tone: "mid", crease: "lo" }));
  out.push(L(k.knurl(cx, cy, 5.4, HATCH_TOP + 4.6, HATCH_TOP + 8.2, 26, P, 0.5), { tone: "lo" }));
  out.push(L(k.ring(cx, cy, 15.5, 94, P, 44), { tone: "hi" }));
  out.push(L(k.ring(cx, cy, 13.6, 94, P, 44), { tone: "mid" }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    out.push(L(k.lineOnTop([cx + Math.cos(a) * 5, cy + Math.sin(a) * 5], [cx + Math.cos(a) * 15, cy + Math.sin(a) * 15], 94.05, P), { tone: "mid" }));
  }
  out.push(S(k.cylinder(cx + 15.5, cy, 2.6, 94, 6, P, 16, 0.5), { tone: "hi", lit: true }));
  // beacon lamp
  const [bx, by] = [cx - 27, cy - 29];
  out.push(S(k.cylinder(bx, by, 3.2, CAP_TOP, 6, P, 18), { tone: "mid" }));
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: bx - 8, y: by - 8, w: 16, d: 16, r: 7 }, CAP_TOP + 6, 13, P)}" style="filter:blur(9px);opacity:.22;fill:var(--anatomy-lit)"/>`);
  out.push(`<g data-part="beacon" opacity=".7">${S(k.cylinder(bx, by, 6.6, CAP_TOP + 6, 11, P, 28, 1.6), { tone: "hi", lit: true })}${L(k.sideArc(bx, by, 6.6, CAP_TOP + 9.5, P, 22), { tone: "hi" })}</g>`);
  return out.join("");
}

function plaque() {
  const out = [];
  out.push(S(k.slabOf(PLAQUE, 0, 2.6, P, 5, 0.6), { tone: "mid", crease: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(PLAQUE, 3.4), 2.65, P, 5), { tone: "faint" }));
  out.push(D(k.corners(PLAQUE, 6).map(([sx, sy]) => at([sx, sy, 2.6])), { size: 0.42, tone: "lo" }));
  out.push(T(k.topMatrix([PLAQUE.x + 9, PLAQUE.y + 17.5], 2.7, P, "x"), "PRANSHU SHARMA", { size: 10.4, tone: "hi" }));
  out.push(T(k.topMatrix([PLAQUE.x + 9, PLAQUE.y + 30.5], 2.7, P, "x"), "ROLL 2500320100845", { size: 8.6, tone: "hi" }));
  out.push(T(k.topMatrix([PLAQUE.x + 9, PLAQUE.y + 42], 2.7, P, "x"), "/HEALTH · PROBLEM 2 · OK", { size: 6.4, tone: "mid" }));
  // health LED
  const [lx, ly] = [PLAQUE.x + PLAQUE.w - 21, PLAQUE.y + 18];
  out.push(S(k.cylinder(lx, ly, 5.2, 2.6, 1.6, P, 20), { tone: "lo" }));
  out.push(`<circle cx="${at([lx, ly, 4.3])[0].toFixed(2)}" cy="${at([lx, ly, 4.3])[1].toFixed(2)}" r="5.4" fill="var(--anatomy-green)" opacity=".9"/>`);
  out.push(`<circle cx="${at([lx, ly, 4.3])[0].toFixed(2)}" cy="${at([lx, ly, 4.3])[1].toFixed(2)}" r="10" fill="var(--anatomy-green)" opacity=".16"/>`);
  return out.join("");
}

/* ----------------------------------------------------------------- figure */
function buildBody(staticPose = true) {
  const needleTurn = TARGET_TURN;
  return [
    plinth(),
    crate(),
    canister(),
    intake(),
    engineHousing(),
    dial(),
    rollers(),
    gantry(),
    `<g data-part="selector" transform="${staticPose ? k.translateAlong(P, [PAAS_DX, 0, 0]) : ""}">${selector()}</g>`,
    hopper(),
    beltAndToken().replace('<g data-part="token">', `<g data-part="token"${staticPose ? ' style="opacity:0"' : ""}>`),
    gate(),
    trayAndSheet().replace('<g data-part="sheet">', `<g data-part="sheet"${staticPose ? ` transform="${k.translateAlong(P, [0, SHEET_OUT, 0])}"` : ""}>`),
    cableAndBox(),
    vault(),
    plaque(),
    `<g data-part="needle"><path class="iso-line" data-tone="lit" data-free="start" d="${needleAt(needleTurn)}" style="stroke-width:1.3"/></g>`,
    `<g data-part="needle-static" style="display:none"></g>`,
  ].join("");
}

const LABEL =
  "The CloudWise sizing bench: an isometric model of the CloudWise architecture. An intake console with a 24-hour traffic bar deck represents the browser UI; a request token rides a conveyor through the API gate into the advisor engine, a machine with five rate rollers (IaaS on-demand, IaaS reserved, PaaS, SaaS and on-premise), a selector carriage that scans them and stops over PaaS, a cost dial that reads Rs 7,810 per month, and an estimate tray with a printed sheet. An orange cable links the engine to the Neon Postgres vault with its handwheel hatch and beacon. A GitHub crate feeds the deploy, a sealed ENV canister sits behind the engine, and the health plaque carries the name Pranshu Sharma, roll number 2500320100845, Problem 2 and /health.";

const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: LABEL,
  body: [`<style>${CW_CSS}</style>`, `<rect width="${WIDTH}" height="${HEIGHT}" fill="#151413"/>`, buildBody(true)],
  standalone: "dark",
});
writeFileSync(join(ROOT, "docs", "architecture.svg"), figure + "\n");

const kitSource = readFileSync(join(HERE, "iso-kit.mjs"), "utf8").replace(/^export /gm, "");

const liveSvg = k.figureSvg({ width: WIDTH, height: HEIGHT, label: LABEL, body: buildBody(false) });
const live = `
const P = ${JSON.stringify(P)};
const DIAL = ${JSON.stringify(DIAL)};
const DIAL_R = ${DIAL_R}, DIAL_TOP = ${DIAL_TOP}, TARGET = ${TARGET_TURN}, SCALE = ${DIAL_SCALE}, PAAS = ${PAAS_MONTHLY};
const CABLE = ${JSON.stringify(CABLE)};
const PAAS_DX = ${PAAS_DX}, SHEET_OUT = ${SHEET_OUT}, TOKEN_X0 = ${TOKEN_X0}, TOKEN_X1 = ${TOKEN_X1}, BELT_TOP = ${BELT_TOP}, TOKEN_Y = ${TOKEN_Y};
const CYCLE = 7.6;
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const selector = svg.querySelector('[data-part="selector"]');
const sheet = svg.querySelector('[data-part="sheet"]');
const needle = svg.querySelector('[data-part="needle"]');
const token = svg.querySelector('[data-part="token"]');
const pulse = svg.querySelector('[data-part="pulse"]');
const beacon = svg.querySelector('[data-part="beacon"]');
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const between = (t, a, b) => t >= a && t <= b;
const seq = (t, keys) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0)); }
  }
  return keys[keys.length - 1][1];
};
const spring = (u) => { u = clamp(u, 0, 1); return u >= 1 ? 1 : 1 - Math.exp(-6 * u) * (Math.cos(6 * u) + Math.sin(6 * u)); };
const pts = CABLE.map((p) => iso(p, P));
const lens = []; let total = 0;
for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); total += l; }
const cableAt = (u) => {
  let d = clamp(u, 0, 1) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) { const s = d / lens[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s]; }
    d -= lens[i];
  }
  return pts[pts.length - 1];
};
const needleAt = ${needleAt.toString().replace("k.lineOnTop", "lineOnTop").replace(/P\)\s*\n\s*\}/, "P) }").replace(/\n\s*/g, " ")};
let clock = 0, last = 0, frame = 0, visible = true, saves = 0, cycle = 0, counted = false;
const SKIP = 0.95;
function apply(t, calm) {
  // request token rides the conveyor and slips into the API gate
  const x = seq(t, [[0.1, TOKEN_X0], [SKIP, TOKEN_X1]]);
  token.setAttribute("transform", translateAlong(P, [x - TOKEN_X0, 0, 0]));
  token.style.opacity = calm ? "0" : (t > 0.04 && t < SKIP + 0.03 ? "1" : "0");
  // selector carriage scans the five rate rollers and settles over PaaS
  const dx = seq(t, [[0.8, 0], [1.02, 32], [1.24, 64], [1.46, 96], [1.68, 128], [2.3, PAAS_DX]]);
  selector.setAttribute("transform", translateAlong(P, [dx, 0, 0]));
  // cost dial needle swings to the PaaS quote with a damped spring
  const turn = TARGET * spring((t - 1.35) / 1.35);
  needle.firstElementChild.setAttribute("d", needleAt(turn));
  // printed estimate slides out of the tray, then retracts before the next run
  const dy = seq(t, [[2.7, 0], [3.55, SHEET_OUT], [6.55, SHEET_OUT], [7.0, 0]]);
  sheet.setAttribute("transform", translateAlong(P, [0, dy, 0]));
  // save pulse runs down the orange link to the Neon vault
  const travelling = between(t, 3.75, 4.75);
  if (travelling && !calm) { const [px, py] = cableAt((t - 3.75) / 1.0); pulse.setAttribute("cx", px.toFixed(2)); pulse.setAttribute("cy", py.toFixed(2)); pulse.setAttribute("opacity", "1"); }
  else pulse.setAttribute("opacity", "0");
  const flare = calm ? 0 : between(t, 4.7, 5.6) ? Math.sin(Math.PI * (t - 4.7) / 0.9) : 0;
  beacon.setAttribute("opacity", (0.6 + 0.4 * flare).toFixed(2));
  if (!counted && t >= 4.72) { saves += 1; counted = true; }
  if (t >= CYCLE - 0.05) { clock = 0; cycle += 1; counted = false; }
  // live readout
  let text = "PaaS · Public · ₹7,810 / mo";
  if (!calm) {
    if (between(t, 0.05, 1.3)) text = "POST /api/estimate ← workload";
    else if (between(t, 1.3, 2.6)) text = "scanning 5 service models";
    else if (between(t, 2.6, 3.75)) text = "PaaS · Public · ₹7,810 / mo";
    else if (between(t, 3.75, 4.72)) text = "saving scenario → Neon";
    else if (between(t, 4.72, 6.9)) text = "saved → Neon · run #" + saves;
  }
  if (readout.textContent !== text) readout.textContent = text;
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  clock += dt;
  apply(clock, false);
  frame = visible ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible && !still.matches) { last = 0; frame = requestAnimationFrame(tick); } };
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }).observe(stage);
const restart = () => { if (still.matches) { apply(5.0, true); return; } clock = 0.001; counted = false; last = 0; apply(clock, false); run(); };
stage.addEventListener("pointerdown", restart);
stage.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); restart(); } });
if (still.matches) { apply(5.0, true); } else { apply(0, false); run(); }
`;

const plate = {
  fig: "Fig 1",
  title: "CloudWise · architecture",
  hint: "Click the bench to run an estimate",
  readout: "PaaS · Public · ₹7,810 / mo",
  keys: [
    { mark: "lit", label: "Orange parts move with a request: token, selector carriage, cost needle, save pulse and vault beacon" },
    { mark: "flat", label: "Plinth = one Vercel Hobby deploy: CDN pages + serverless route handlers (/health, /api/*)" },
    { mark: "raised", label: "Advisor engine = the pure TypeScript cost engine sizing five service models from one rate card" },
    { mark: "dim", label: "Neon vault = Postgres scenarios table · GitHub crate feeds the deploy · ENV canister = sealed variables" },
  ],
  caption:
    "A workload token leaves the intake console, passes the API gate and enters the advisor engine: a selector scans five rate rollers (IaaS on-demand, IaaS reserved, PaaS, SaaS, on-premise), stops over PaaS, and the cost dial settles on ₹7,810 per month. The printed estimate slides out of the tray and a save pulse travels down the orange link to the Neon vault. The plaque carries /health: Pranshu Sharma · 2500320100845 · Problem 2.",
  body: `<div class="iso-stage" tabindex="0" role="button" aria-label="CloudWise architecture: activate to run an estimate" data-part="stage">${liveSvg}</div>`,
};

const pageBody = k.plateHtml(plate);
const html = k
  .pageHtml({ title: "CloudWise architecture", theme: "dark", body: pageBody, script: kitSource + "\n" + live, width: 1220 })
  .replace("</style>", CW_CSS + "\n.iso-stage{cursor:pointer;outline:none;border-radius:2px}\n.iso-stage:focus-visible{outline:2px solid var(--anatomy-lit);outline-offset:6px}\n</style>");
writeFileSync(join(ROOT, "docs", "architecture.html"), html);
console.log("wrote docs/architecture.svg + docs/architecture.html", "projection", JSON.stringify(P));
