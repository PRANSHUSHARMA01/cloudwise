import { describe, expect, it } from "vitest";
import { breakEven, buildOptions, elasticity, estimate, instancesNeeded, mixedPlan, validateWorkload } from "@/lib/engine";
import { DEFAULT_WORKLOAD, TEMPLATES } from "@/lib/templates";
import type { Workload } from "@/lib/types";

const flat = (rps: number, over: Partial<Workload> = {}): Workload => ({
  users: 100,
  curve: Array(24).fill(rps),
  storageGb: 100,
  dataOutGb: 10,
  needsOsControl: false,
  dataOnCampus: false,
  sharedWithIncubator: false,
  ...over,
});
const opt = (w: Workload, id: string) => buildOptions(w).options.find((o) => o.id === id)!;

describe("instancesNeeded (page-1 formula)", () => {
  it("is ceiling(rps / (capacity x 0.7)), never below 1", () => {
    expect(instancesNeeded(70, 100)).toBe(1); // exactly at 70%
    expect(instancesNeeded(70.01, 100)).toBe(2);
    expect(instancesNeeded(0, 100)).toBe(1);
    expect(instancesNeeded(140, 200)).toBe(1);
    expect(instancesNeeded(141, 200)).toBe(2);
    expect(instancesNeeded(280, 400)).toBe(1);
    expect(instancesNeeded(105, 150)).toBe(1);
    expect(instancesNeeded(106, 150)).toBe(2);
  });
});

describe("monthly cost comparison, flat 70 req/s, 100 users, 100 GB, 10 GB out", () => {
  const w = flat(70);
  it("IaaS on-demand: cheapest size, 24 x 30 hours", () => {
    const o = opt(w, "iaas-ondemand");
    expect(o.compute).toBe(2880); // Small 24 x 4 x 30
    expect(o.storage).toBe(200);
    expect(o.transfer).toBe(50);
    expect(o.total).toBe(3130);
  });
  it("IaaS reserved: 40% off, all 720 hours", () => {
    expect(opt(w, "iaas-reserved").compute).toBe(1728); // 1 x 4 x 0.6 x 720
  });
  it("PaaS", () => expect(opt(w, "paas").compute).toBe(4320)); // 24 x 6 x 30
  it("SaaS is per user and bundles storage/transfer", () => {
    const o = opt(w, "saas");
    expect(o.compute).toBe(15000);
    expect(o.storage + o.transfer).toBe(0);
  });
  it("on-premise: 240000/36 + 3000 per server", () => {
    const o = opt(w, "onprem");
    expect(o.compute).toBeCloseTo(9666.67, 2);
  });
});

describe("elasticity simulator", () => {
  const curve = Array(24).fill(10);
  curve[5] = 150;
  curve[6] = 150; // needs 3 Small from hour 5; the new ones only arrive at hour 6
  const w = flat(10, { curve });
  const e = elasticity(w, "small");
  it("flags the SLA breach caused by the scale-up delay", () => {
    expect(e.breachHours).toEqual([5]);
    expect(e.rows[5].serving).toBe(1);
    expect(e.rows[6].serving).toBe(3);
    expect(e.rows[5].overload).toBe(true); // 150 rps on one 100 req/s instance
  });
  it("computes fixed-peak vs elastic cost and waste", () => {
    expect(e.peakInstances).toBe(3);
    expect(e.fixedCostPerMonth).toBe(3 * 24 * 4 * 30); // 8640
    expect(e.elasticCostPerMonth).toBe(28 * 4 * 30); // 3360
    expect(e.savedPerMonth).toBe(5280);
    expect(e.wastePct).toBeCloseTo(61.11, 2);
  });
  it("has no breach when traffic is flat", () => {
    expect(elasticity(flat(50), "small").breachHours).toEqual([]);
  });
});

describe("recommendation rules", () => {
  it("data on campus + steady traffic -> IaaS + Private", () => {
    const r = estimate(flat(60, { dataOnCampus: true })).recommendation;
    expect(r.serviceModel).toBe("IaaS");
    expect(r.deploymentModel).toBe("Private");
  });
  it("data on campus + bursty traffic -> Hybrid", () => {
    const w = { ...DEFAULT_WORKLOAD, dataOnCampus: true };
    expect(estimate(w).recommendation.deploymentModel).toBe("Hybrid");
  });
  it("OS control -> IaaS + Public", () => {
    const r = estimate({ ...DEFAULT_WORKLOAD, needsOsControl: true }).recommendation;
    expect([r.serviceModel, r.deploymentModel]).toEqual(["IaaS", "Public"]);
  });
  it("no OS control: tiny user base -> SaaS, large user base -> PaaS", () => {
    expect(estimate(flat(70, { users: 100 })).recommendation.serviceModel).toBe("PaaS"); // SaaS 15000 > PaaS 4320
    expect(estimate(flat(70, { users: 10 })).recommendation.serviceModel).toBe("SaaS"); // 1500 <= 4320
  });
  it("shared with incubator -> Community", () => {
    expect(estimate(flat(70, { sharedWithIncubator: true })).recommendation.deploymentModel).toBe("Community");
  });
  it("every reason names a rule id", () => {
    for (const t of Object.values(TEMPLATES)) {
      const r = estimate({ ...DEFAULT_WORKLOAD, curve: t.curve }).recommendation;
      expect(r.reasons.length).toBe(2);
    }
  });
});

describe("bonus: mixed plan and break-even", () => {
  it("mixed plan is never worse than pure on-demand or pure reserved", () => {
    for (const t of Object.values(TEMPLATES)) {
      const w = { ...DEFAULT_WORKLOAD, curve: t.curve };
      const m = mixedPlan(w);
      const o = buildOptions(w).options;
      expect(m.total).toBeLessThanOrEqual(o.find((x) => x.id === "iaas-ondemand")!.total + 1e-6);
      expect(m.total).toBeLessThanOrEqual(o.find((x) => x.id === "iaas-reserved")!.total + 1e-6);
    }
  });
  it("on-prem beats flat on-demand after ~29 months (240000 / (11520-3000))", () => {
    // 2800 req/s flat: 10 Large. On-demand Large-equivalent costs more per month than upkeep alone.
    const w = flat(2800, { storageGb: 0, dataOutGb: 0 });
    const o = buildOptions(w).options;
    const b = breakEven(w, o, mixedPlan(w));
    const od = b.crossovers.find((c) => c.id === "iaas-ondemand")!;
    expect(b.servers).toBe(10);
    expect(od.month).not.toBeNull();
    expect(od.month!).toBeGreaterThan(20);
    expect(od.month!).toBeLessThan(36);
  });
});

describe("validation", () => {
  it("accepts the default workload", () => expect(validateWorkload(DEFAULT_WORKLOAD).ok).toBe(true));
  it("rejects bad input with readable messages", () => {
    const r = validateWorkload({ users: -5, curve: [1, 2, 3], storageGb: "x", dataOutGb: 1, needsOsControl: "yes", dataOnCampus: true });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.join(" ")).toMatch(/users/);
      expect(r.errors.join(" ")).toMatch(/24 numbers/);
      expect(r.errors.join(" ")).toMatch(/needsOsControl/);
    }
  });
});

describe("College ERP reference numbers (also quoted in docs/AGENT_PROMPT.md)", () => {
  const e = estimate(DEFAULT_WORKLOAD);
  const get = (id: string) => e.options.find((o) => o.id === id)!;
  it("matches the hand-checked costs", () => {
    expect(get("iaas-ondemand").compute).toBe(5880);
    expect(get("iaas-reserved").compute).toBe(6912);
    expect(get("paas").compute).toBe(6660);
    expect(get("saas").compute).toBe(120000);
    expect(get("onprem").compute).toBeCloseTo(9666.67, 2);
    expect([get("iaas-ondemand").storage, get("iaas-ondemand").transfer]).toEqual([400, 750]);
  });
  it("matches the simulator numbers on Small", () => {
    expect(e.elasticity.target.id).toBe("small");
    expect(e.elasticity.breachHours).toEqual([7, 8, 9, 14, 19]);
    expect(e.elasticity.wastePct).toBeCloseTo(48.96, 2);
    expect(e.elasticity.savedPerMonth).toBe(5640);
    expect(e.mixedPlan.reservedCount).toBe(1);
    expect(e.mixedPlan.total).toBe(5878);
  });
});
