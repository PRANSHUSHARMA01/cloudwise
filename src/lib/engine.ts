import { LIMITS, MODEL, RATES, SYSTEM, type VmSizeId } from "@/config/params";
import type {
  BreakEven,
  CostOption,
  ElasticityResult,
  Estimate,
  HourRow,
  HybridPlan,
  MixedPlan,
  Recommendation,
  RuleFired,
  VmAlternative,
  Workload,
} from "./types";

const round2 = (n: number) => Math.round(n * 100) / 100;
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
const VM_IDS = Object.keys(RATES.vm) as VmSizeId[];

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export function validateWorkload(input: unknown): { ok: true; value: Workload } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const o = (input ?? {}) as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);

  const users = num(o.users);
  if (!(Number.isInteger(users) && users >= 1 && users <= LIMITS.maxUsers))
    errors.push(`users must be a whole number from 1 to ${LIMITS.maxUsers.toLocaleString("en-IN")}`);

  let curve: number[] = [];
  if (!Array.isArray(o.curve) || o.curve.length !== 24) {
    errors.push("curve must be an array of exactly 24 numbers (requests per second for each hour)");
  } else {
    curve = o.curve.map(num);
    curve.forEach((v, h) => {
      if (!(v >= 0 && v <= LIMITS.maxRps)) errors.push(`curve[${h}] must be a number from 0 to ${LIMITS.maxRps.toLocaleString("en-IN")}`);
    });
  }

  const storageGb = num(o.storageGb);
  if (!(storageGb >= 0 && storageGb <= LIMITS.maxGb)) errors.push("storageGb must be a number from 0 upwards");
  const dataOutGb = num(o.dataOutGb);
  if (!(dataOutGb >= 0 && dataOutGb <= LIMITS.maxGb)) errors.push("dataOutGb must be a number from 0 upwards");

  if (typeof o.needsOsControl !== "boolean") errors.push("needsOsControl must be true or false");
  if (typeof o.dataOnCampus !== "boolean") errors.push("dataOnCampus must be true or false");
  if (o.sharedWithIncubator !== undefined && typeof o.sharedWithIncubator !== "boolean")
    errors.push("sharedWithIncubator must be true or false");

  if (errors.length) return { ok: false, errors: errors.slice(0, 12) };
  return {
    ok: true,
    value: {
      users,
      curve,
      storageGb,
      dataOutGb,
      needsOsControl: o.needsOsControl as boolean,
      dataOnCampus: o.dataOnCampus as boolean,
      sharedWithIncubator: (o.sharedWithIncubator as boolean | undefined) ?? false,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Core formulas                                                       */
/* ------------------------------------------------------------------ */

/** Instances needed in an hour = ceiling(rps / (capacity x target utilisation)), never below the minimum. */
export function instancesNeeded(rps: number, capacity: number): number {
  const ratio = rps / (capacity * SYSTEM.targetUtilisation);
  // tiny epsilon so 70.0000000001 rounding noise cannot add a phantom instance
  return Math.max(SYSTEM.minInstances, Math.ceil(ratio - 1e-9));
}

export const neededSchedule = (curve: number[], capacity: number) => curve.map((r) => instancesNeeded(r, capacity));

const storageCost = (w: Workload) => w.storageGb * RATES.storagePerGbMonth;
const transferCost = (w: Workload) => w.dataOutGb * RATES.transferPerGb;

/* ------------------------------------------------------------------ */
/* Cost options                                                        */
/* ------------------------------------------------------------------ */

function onDemandFor(w: Workload, size: VmSizeId) {
  const vm = RATES.vm[size];
  const needed = neededSchedule(w.curve, vm.capacity);
  const instanceHoursPerDay = sum(needed);
  const compute = instanceHoursPerDay * vm.pricePerHour * SYSTEM.daysPerMonth;
  return { vm, needed, instanceHoursPerDay, compute, peak: Math.max(...needed) };
}

function reservedFor(w: Workload, size: VmSizeId) {
  const vm = RATES.vm[size];
  const peak = Math.max(...neededSchedule(w.curve, vm.capacity));
  const compute = peak * vm.pricePerHour * (1 - RATES.reservedDiscount) * SYSTEM.hoursPerMonth;
  return { vm, peak, compute };
}

export function buildOptions(w: Workload): {
  options: CostOption[];
  vmAlternatives: { onDemand: VmAlternative[]; reserved: VmAlternative[] };
} {
  const st = storageCost(w);
  const tr = transferCost(w);

  // IaaS on-demand: try every VM size, keep the cheapest (ties go to the smaller size).
  const odAlts = VM_IDS.map((s) => ({ s, ...onDemandFor(w, s) }));
  const bestOd = odAlts.reduce((a, b) => (b.compute < a.compute ? b : a));
  const rsAlts = VM_IDS.map((s) => ({ s, ...reservedFor(w, s) }));
  const bestRs = rsAlts.reduce((a, b) => (b.compute < a.compute ? b : a));

  const paasNeeded = neededSchedule(w.curve, RATES.paas.capacity);
  const paasCompute = sum(paasNeeded) * RATES.paas.pricePerHour * SYSTEM.daysPerMonth;

  const saasCompute = w.users * RATES.saas.pricePerUserMonth;
  const saasExtras = MODEL.saasIncludesStorageTransfer ? { st: 0, tr: 0 } : { st, tr };

  const servers = Math.max(...neededSchedule(w.curve, RATES.onPrem.capacity));
  const perServerMonth = RATES.onPrem.oneTime / RATES.onPrem.months + RATES.onPrem.monthlyUpkeep;
  const onPremExtras = MODEL.onPremChargesStorageTransfer ? { st, tr } : { st: 0, tr: 0 };

  const mk = (o: Omit<CostOption, "total">): CostOption => ({
    ...o,
    compute: round2(o.compute),
    storage: round2(o.storage),
    transfer: round2(o.transfer),
    total: round2(o.compute + o.storage + o.transfer),
  });

  const options: CostOption[] = [
    mk({
      id: "iaas-ondemand",
      label: "IaaS on-demand",
      serviceModel: "IaaS",
      deployment: "Public",
      compute: bestOd.compute,
      storage: st,
      transfer: tr,
      detail: `${bestOd.vm.label} (₹${bestOd.vm.pricePerHour}/hr), ${bestOd.instanceHoursPerDay} instance-hours a day x 30 days. Cheapest of the three sizes.`,
      meta: { size: bestOd.vm.label, instanceHoursPerDay: bestOd.instanceHoursPerDay, peakInstances: bestOd.peak },
    }),
    mk({
      id: "iaas-reserved",
      label: "IaaS reserved",
      serviceModel: "IaaS",
      deployment: "Public",
      compute: bestRs.compute,
      storage: st,
      transfer: tr,
      detail: `${bestRs.peak} x ${bestRs.vm.label} reserved for the peak, 40% off, billed all ${SYSTEM.hoursPerMonth} hours.`,
      meta: { size: bestRs.vm.label, instances: bestRs.peak },
    }),
    mk({
      id: "paas",
      label: "PaaS",
      serviceModel: "PaaS",
      deployment: "Public",
      compute: paasCompute,
      storage: st,
      transfer: tr,
      detail: `₹${RATES.paas.pricePerHour}/hr per app instance (${RATES.paas.capacity} req/s), ${sum(paasNeeded)} instance-hours a day x 30 days.`,
      meta: { instanceHoursPerDay: sum(paasNeeded), peakInstances: Math.max(...paasNeeded) },
    }),
    mk({
      id: "saas",
      label: "SaaS",
      serviceModel: "SaaS",
      deployment: "Public",
      compute: saasCompute,
      storage: saasExtras.st,
      transfer: saasExtras.tr,
      detail: `${w.users.toLocaleString("en-IN")} users x ₹${RATES.saas.pricePerUserMonth}. Storage and transfer are ${MODEL.saasIncludesStorageTransfer ? "included in the subscription" : "billed extra"}.`,
      meta: { users: w.users },
    }),
    mk({
      id: "onprem",
      label: "On-premise",
      serviceModel: "IaaS",
      deployment: "Private",
      compute: servers * perServerMonth,
      storage: onPremExtras.st,
      transfer: onPremExtras.tr,
      detail: `${servers} x server (VM Large): ₹${(RATES.onPrem.oneTime / RATES.onPrem.months).toFixed(2)} amortised + ₹${RATES.onPrem.monthlyUpkeep.toLocaleString("en-IN")} upkeep per server a month.`,
      meta: { servers, perServerMonth: round2(perServerMonth) },
    }),
  ];

  return {
    options,
    vmAlternatives: {
      onDemand: odAlts.map((a) => ({ size: a.vm.label, compute: round2(a.compute), total: round2(a.compute + st + tr) })),
      reserved: rsAlts.map((a) => ({ size: a.vm.label, compute: round2(a.compute), total: round2(a.compute + st + tr) })),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Mixed plan (reserved base + on-demand peaks) and hybrid plan         */
/* ------------------------------------------------------------------ */

export function mixedPlan(w: Workload): MixedPlan {
  const st = storageCost(w);
  const tr = transferCost(w);
  let best: { size: VmSizeId; n: number; res: number; od: number; total: number; sweep: { reserved: number; total: number }[] } | null = null;

  for (const size of VM_IDS) {
    const vm = RATES.vm[size];
    const needed = neededSchedule(w.curve, vm.capacity);
    const peak = Math.max(...needed);
    const sweep: { reserved: number; total: number }[] = [];
    let localBest = { n: 0, res: 0, od: 0, total: Infinity };
    for (let n = 0; n <= peak; n++) {
      const res = n * vm.pricePerHour * (1 - RATES.reservedDiscount) * SYSTEM.hoursPerMonth;
      const od = sum(needed.map((x) => Math.max(0, x - n))) * vm.pricePerHour * SYSTEM.daysPerMonth;
      const total = res + od;
      sweep.push({ reserved: n, total: round2(total) });
      if (total < localBest.total - 1e-9) localBest = { n, res, od, total };
    }
    if (!best || localBest.total < best.total - 1e-9) best = { size, ...localBest, sweep };
  }
  const b = best!;
  const opts = buildOptions(w).options;
  const od = opts.find((o) => o.id === "iaas-ondemand")!;
  const rs = opts.find((o) => o.id === "iaas-reserved")!;
  const total = b.total + st + tr;
  return {
    size: RATES.vm[b.size].label,
    reservedCount: b.n,
    reservedCost: round2(b.res),
    onDemandCost: round2(b.od),
    storage: round2(st),
    transfer: round2(tr),
    total: round2(total),
    savingVsOnDemand: round2(od.total - total),
    savingVsReserved: round2(rs.total - total),
    sweep: b.sweep,
  };
}

/** Hybrid cloud: own servers for the base load on campus, burst into on-demand VM Large for peaks. */
export function hybridPlan(w: Workload): HybridPlan {
  const vm = RATES.vm.large;
  const needed = neededSchedule(w.curve, vm.capacity);
  const peak = Math.max(...needed);
  const perServer = RATES.onPrem.oneTime / RATES.onPrem.months + RATES.onPrem.monthlyUpkeep;
  let best = { k: 1, own: Infinity, burst: 0, total: Infinity };
  for (let k = 1; k <= peak; k++) {
    const own = k * perServer;
    const burst = sum(needed.map((x) => Math.max(0, x - k))) * vm.pricePerHour * SYSTEM.daysPerMonth;
    if (own + burst < best.total - 1e-9) best = { k, own, burst, total: own + burst };
  }
  // Data stays on campus: storage is on the campus servers; only burst compute leaves, so transfer is charged on cloud side.
  const st = MODEL.onPremChargesStorageTransfer ? storageCost(w) : 0;
  const tr = transferCost(w);
  return {
    onPremServers: best.k,
    burstSize: vm.label,
    onPremCost: round2(best.own),
    burstCost: round2(best.burst),
    storage: round2(st),
    transfer: round2(tr),
    total: round2(best.total + st + tr),
  };
}

/* ------------------------------------------------------------------ */
/* Elasticity simulator                                                */
/* ------------------------------------------------------------------ */

export type ElasticityTargetId = VmSizeId | "paas";

export function elasticity(w: Workload, targetId: ElasticityTargetId): ElasticityResult {
  const target =
    targetId === "paas"
      ? { id: "paas", label: "PaaS app instance", capacity: RATES.paas.capacity, pricePerHour: RATES.paas.pricePerHour }
      : { id: targetId, label: RATES.vm[targetId].label, capacity: RATES.vm[targetId].capacity, pricePerHour: RATES.vm[targetId].pricePerHour };

  const needed = neededSchedule(w.curve, target.capacity);
  const peak = Math.max(...needed);

  // Scale-up delay: instances ordered during hour h-1 serve from hour h. Scale-down is instant.
  // So in hour h we can use at most what the previous hour asked for: serving = min(needed[h], needed[h-1]).
  // Hour 0 starts warm (serving = needed[0]).
  const rows: HourRow[] = needed.map((n, h) => {
    const serving = h === 0 ? n : Math.min(n, needed[h - 1]);
    const util = w.curve[h] / (serving * target.capacity);
    return {
      hour: h,
      rps: w.curve[h],
      needed: n,
      serving,
      fixed: peak,
      utilisation: round2(util),
      breach: serving < n,
      overload: util > 1,
    };
  });

  const neededHours = sum(needed);
  const fixedCostPerDay = peak * 24 * target.pricePerHour;
  const elasticCostPerDay = neededHours * target.pricePerHour; // matches the comparison table
  return {
    target,
    rows,
    peakInstances: peak,
    fixedCostPerDay,
    elasticCostPerDay,
    fixedCostPerMonth: fixedCostPerDay * SYSTEM.daysPerMonth,
    elasticCostPerMonth: elasticCostPerDay * SYSTEM.daysPerMonth,
    savedPerMonth: round2((fixedCostPerDay - elasticCostPerDay) * SYSTEM.daysPerMonth),
    wastePct: round2((1 - neededHours / (24 * peak)) * 100),
    breachHours: rows.filter((r) => r.breach).map((r) => r.hour),
  };
}

/* ------------------------------------------------------------------ */
/* Break-even: on-premise vs cheapest cloud                            */
/* ------------------------------------------------------------------ */

export function breakEven(w: Workload, options: CostOption[], mixed: MixedPlan): BreakEven {
  const onprem = options.find((o) => o.id === "onprem")!;
  const servers = Number(onprem.meta.servers);
  const upfront = servers * RATES.onPrem.oneTime;
  const onPremMonthly = servers * RATES.onPrem.monthlyUpkeep + onprem.storage + onprem.transfer;

  const lines = [
    ...["iaas-ondemand", "iaas-reserved", "paas"].map((id) => {
      const o = options.find((x) => x.id === id)!;
      return { id, label: o.label, monthly: o.total };
    }),
    { id: "mixed", label: "Mixed plan", monthly: mixed.total },
  ];

  const horizon = MODEL.breakEvenHorizonMonths;
  const crossovers = lines.map((l) => {
    let month: number | null = null;
    for (let m = 1; m <= horizon; m++) {
      if (upfront + onPremMonthly * m <= l.monthly * m) {
        month = m;
        break;
      }
    }
    return { ...l, monthly: round2(l.monthly), month };
  });

  const series: BreakEven["series"] = [];
  for (let m = 0; m <= horizon; m++) {
    const row: Record<string, number> = { month: m, onPrem: round2(upfront + onPremMonthly * m) };
    for (const l of lines) row[l.id] = round2(l.monthly * m);
    series.push(row as BreakEven["series"][number]);
  }
  const months = crossovers.map((c) => c.month).filter((m): m is number => m !== null);
  return { servers, onPremUpfront: upfront, onPremMonthly: round2(onPremMonthly), crossovers, firstMonth: months.length ? Math.min(...months) : null, horizon, series };
}

/* ------------------------------------------------------------------ */
/* Recommendation engine - every rule is shown on "How we decide"       */
/* ------------------------------------------------------------------ */

export const RULES: { id: string; when: string; then: string; why: string }[] = [
  { id: "S1", when: "Data must stay on campus", then: "Service model = IaaS", why: "The rate card has no campus-hosted PaaS or SaaS. The only campus option is the on-premise server, which you manage like a VM." },
  { id: "S2", when: "OS-level control is needed (and data may leave campus)", then: "Service model = IaaS", why: "Only IaaS hands you the operating system. PaaS and SaaS hide it." },
  { id: "S3", when: "No OS control, data may leave campus, and SaaS costs no more than PaaS", then: "Service model = SaaS", why: "A ready-made product with nothing to run is the least work, and here it is also the cheaper one. Assumes an off-the-shelf product fits." },
  { id: "S4", when: "No OS control, data may leave campus, and PaaS is cheaper than SaaS", then: "Service model = PaaS", why: "You keep your own app but skip OS work, and per-user SaaS pricing costs more at this size." },
  { id: "D1", when: "Data on campus and traffic is steady (peak / average is at most 1.5)", then: "Deployment = Private", why: "Steady load fits fixed on-campus servers, so there is little to burst." },
  { id: "D2", when: "Data on campus and traffic is bursty (peak / average above 1.5)", then: "Deployment = Hybrid", why: "Keep data and the base load on campus, burst into the public cloud for peaks." },
  { id: "D3", when: "Data may leave campus and the app is shared with other ABES incubator startups", then: "Deployment = Community", why: "A cloud shared by organisations with the same needs splits cost and rules between them." },
  { id: "D4", when: "Data may leave campus and nothing else applies", then: "Deployment = Public", why: "Pay-as-you-go, elastic, and nothing to buy up front." },
];

export function recommend(w: Workload, options: CostOption[], mixed: MixedPlan, hybrid: HybridPlan): Recommendation {
  const by = (id: string) => options.find((o) => o.id === id)!;
  const rps = w.curve;
  const peak = Math.max(...rps);
  const avg = sum(rps) / 24;
  const ratio = avg > 0 ? peak / avg : 1;
  const reasons: RuleFired[] = [];

  let serviceModel: Recommendation["serviceModel"];
  const saas = by("saas").total;
  const paas = by("paas").total;
  if (w.dataOnCampus) {
    serviceModel = "IaaS";
    reasons.push({ id: "S1", text: "Your data must stay on campus. Only the on-premise server can hold it there, and you manage it like a VM, so the service model is IaaS." });
  } else if (w.needsOsControl) {
    serviceModel = "IaaS";
    reasons.push({ id: "S2", text: "You need OS-level control. Only IaaS gives you the operating system." });
  } else if (saas <= paas) {
    serviceModel = "SaaS";
    reasons.push({ id: "S3", text: `No OS control is needed, and SaaS (₹${saas.toLocaleString("en-IN")}) costs no more than PaaS (₹${paas.toLocaleString("en-IN")}) for ${w.users.toLocaleString("en-IN")} users.` });
  } else {
    serviceModel = "PaaS";
    reasons.push({ id: "S4", text: `No OS control is needed, and PaaS (₹${paas.toLocaleString("en-IN")}) is cheaper than SaaS (₹${saas.toLocaleString("en-IN")}) for ${w.users.toLocaleString("en-IN")} users.` });
  }

  let deploymentModel: Recommendation["deploymentModel"];
  if (w.dataOnCampus && ratio <= MODEL.burstRatio) {
    deploymentModel = "Private";
    reasons.push({ id: "D1", text: `Data stays on campus and traffic is steady (peak is ${ratio.toFixed(2)}x the average), so fixed on-campus servers fit: private cloud.` });
  } else if (w.dataOnCampus) {
    deploymentModel = "Hybrid";
    reasons.push({ id: "D2", text: `Data stays on campus but traffic is bursty (peak is ${ratio.toFixed(2)}x the average): keep the base load on campus and burst into the public cloud, a hybrid cloud.` });
  } else if (w.sharedWithIncubator) {
    deploymentModel = "Community";
    reasons.push({ id: "D3", text: "Your data may leave campus and the app is shared with other ABES incubator startups, so a community cloud shared by that group fits." });
  } else {
    deploymentModel = "Public";
    reasons.push({ id: "D4", text: "Your data may leave campus, so the public cloud's pay-as-you-go pricing and elasticity apply." });
  }

  // The cost line that matches the recommendation
  let plan: Recommendation["recommendedPlan"];
  if (serviceModel === "SaaS") plan = { label: "SaaS subscription", monthly: saas, note: "Per-user subscription." };
  else if (serviceModel === "PaaS") plan = { label: "PaaS", monthly: paas, note: "Pay per app instance-hour." };
  else if (deploymentModel === "Private") plan = { label: "On-premise server(s)", monthly: by("onprem").total, note: "Amortised over 36 months plus upkeep." };
  else if (deploymentModel === "Hybrid") plan = { label: `Hybrid: ${hybrid.onPremServers} on-prem + ${hybrid.burstSize} burst`, monthly: hybrid.total, note: "Own servers for base load, on-demand VMs for peaks." };
  else {
    const cands = [
      { label: "IaaS on-demand", monthly: by("iaas-ondemand").total, note: "Pay per instance-hour." },
      { label: "IaaS reserved", monthly: by("iaas-reserved").total, note: "40% off, billed all month." },
      { label: `Mixed: ${mixed.reservedCount} reserved + on-demand ${mixed.size}`, monthly: mixed.total, note: "Reserved base load plus on-demand peaks." },
    ];
    plan = cands.reduce((a, b) => (b.monthly < a.monthly ? b : a));
  }

  const cheapest = options.reduce((a, b) => (b.total < a.total ? b : a));
  return { serviceModel, deploymentModel, reasons, recommendedPlan: { ...plan, monthly: round2(plan.monthly) }, cheapest: { id: cheapest.id, label: cheapest.label, total: cheapest.total } };
}

/* ------------------------------------------------------------------ */
/* Everything at once - used by the UI and by POST /api/estimate        */
/* ------------------------------------------------------------------ */

export function estimate(w: Workload, targetId?: ElasticityTargetId): Estimate {
  const { options, vmAlternatives } = buildOptions(w);
  const mixed = mixedPlan(w);
  const hybrid = hybridPlan(w);
  const bestSize = (VM_IDS.find((s) => RATES.vm[s].label === String(options[0].meta.size)) ?? "small") as VmSizeId;
  const peak = Math.max(...w.curve);
  const avg = sum(w.curve) / 24;
  return {
    workload: w,
    summary: { peakRps: peak, avgRps: round2(avg), peakToAvg: avg > 0 ? round2(peak / avg) : 1 },
    recommendation: recommend(w, options, mixed, hybrid),
    options,
    vmAlternatives,
    elasticity: elasticity(w, targetId ?? bestSize),
    breakEven: breakEven(w, options, mixed),
    mixedPlan: mixed,
    hybridPlan: hybrid,
  };
}
