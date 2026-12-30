/**
 * ONE config file for every system parameter and every price.
 * Change a value here and the whole app (UI, API, tests) follows.
 * All prices are the fictional ABES Cloud rate card - nothing is ever charged.
 */

export const SYSTEM = {
  /** Each instance is sized to run at 70% of its capacity. */
  targetUtilisation: 0.7,
  /** At least this many instances, every hour. */
  minInstances: 1,
  /** A new instance serves traffic only from the next hour. */
  scaleUpDelayHours: 1,
  /** A 30-day month. */
  daysPerMonth: 30,
  hoursPerMonth: 720,
} as const;

export type VmSizeId = "small" | "medium" | "large";

export const RATES = {
  vm: {
    small: { id: "small", label: "VM Small", spec: "2 vCPU, 4 GB", pricePerHour: 4, capacity: 100 },
    medium: { id: "medium", label: "VM Medium", spec: "4 vCPU, 8 GB", pricePerHour: 8, capacity: 200 },
    large: { id: "large", label: "VM Large", spec: "8 vCPU, 16 GB", pricePerHour: 16, capacity: 400 },
  },
  /** Reserved IaaS: 40% off, but billed for all 720 hours of the month. */
  reservedDiscount: 0.4,
  paas: { pricePerHour: 6, capacity: 150 },
  saas: { pricePerUserMonth: 150 },
  /** On-premise server = VM Large. One-time cost spread over 36 months, plus monthly upkeep. */
  onPrem: { oneTime: 240000, months: 36, monthlyUpkeep: 3000, capacity: 400 },
  storagePerGbMonth: 2,
  transferPerGb: 5,
} as const;

/** Modelling choices the rate card leaves open. Documented on the "How we decide" page. */
export const MODEL = {
  /** SaaS vendor hosts and bills storage + transfer inside the subscription. */
  saasIncludesStorageTransfer: true,
  /** On-premise: you own the disks and the campus link, so the cloud storage/transfer rates do not apply. */
  onPremChargesStorageTransfer: false,
  /** peak / average traffic above this counts as "bursty" (drives private vs hybrid). */
  burstRatio: 1.5,
  /** Months shown on the break-even chart. */
  breakEvenHorizonMonths: 60,
} as const;

export const LIMITS = {
  maxUsers: 10_000_000,
  maxRps: 1_000_000,
  maxGb: 10_000_000,
} as const;

/** Submission identity — returned by GET /health even when ROLL_NO is not set. */
export const ROLL_NO_FALLBACK = "2500320100845";
export const STUDENT_NAME = "Pranshu Sharma";
export const PROBLEM = 2;
