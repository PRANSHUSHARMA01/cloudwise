export interface Workload {
  users: number;
  /** requests per second for each of the 24 hours */
  curve: number[];
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataOnCampus: boolean;
  /** extra: shared with other ABES incubator startups (enables community cloud) */
  sharedWithIncubator: boolean;
}

export type OptionId = "iaas-ondemand" | "iaas-reserved" | "paas" | "saas" | "onprem";

export interface CostOption {
  id: OptionId;
  label: string;
  serviceModel: "IaaS" | "PaaS" | "SaaS";
  deployment: "Public" | "Private";
  compute: number;
  storage: number;
  transfer: number;
  total: number;
  detail: string;
  /** units used to get compute: instances at peak, size, etc. */
  meta: Record<string, string | number>;
}

export interface VmAlternative {
  size: string;
  total: number;
  compute: number;
}

export interface RuleFired {
  id: string;
  text: string;
}

export interface Recommendation {
  serviceModel: "IaaS" | "PaaS" | "SaaS";
  deploymentModel: "Public" | "Private" | "Hybrid" | "Community";
  reasons: RuleFired[];
  /** cost line that matches the recommendation */
  recommendedPlan: { label: string; monthly: number; note: string };
  cheapest: { id: string; label: string; total: number };
}

export interface HourRow {
  hour: number;
  rps: number;
  needed: number;
  serving: number;
  fixed: number;
  utilisation: number; // serving capacity used, 0..n
  breach: boolean;
  overload: boolean; // utilisation above 100%
}

export interface ElasticityResult {
  target: { id: string; label: string; capacity: number; pricePerHour: number };
  rows: HourRow[];
  peakInstances: number;
  fixedCostPerDay: number;
  elasticCostPerDay: number;
  fixedCostPerMonth: number;
  elasticCostPerMonth: number;
  savedPerMonth: number;
  wastePct: number;
  breachHours: number[];
}

export interface BreakEven {
  servers: number;
  onPremUpfront: number;
  onPremMonthly: number;
  /** cloud options compared against on-premise, with the first month on-premise is cheaper (null = never within the horizon) */
  crossovers: { id: string; label: string; monthly: number; month: number | null }[];
  /** earliest crossover across all cloud options, or null */
  firstMonth: number | null;
  horizon: number;
  /** cumulative cost per month; keys are "onPrem" and each crossover id */
  series: ({ month: number } & Record<string, number>)[];
}

export interface MixedPlan {
  size: string;
  reservedCount: number;
  reservedCost: number;
  onDemandCost: number;
  storage: number;
  transfer: number;
  total: number;
  savingVsOnDemand: number;
  savingVsReserved: number;
  /** total compute cost for each reserved count 0..peak (for the chart) */
  sweep: { reserved: number; total: number }[];
}

export interface HybridPlan {
  onPremServers: number;
  burstSize: string;
  onPremCost: number;
  burstCost: number;
  storage: number;
  transfer: number;
  total: number;
}

export interface Estimate {
  workload: Workload;
  summary: { peakRps: number; avgRps: number; peakToAvg: number };
  recommendation: Recommendation;
  options: CostOption[];
  vmAlternatives: { onDemand: VmAlternative[]; reserved: VmAlternative[] };
  elasticity: ElasticityResult;
  breakEven: BreakEven;
  mixedPlan: MixedPlan;
  hybridPlan: HybridPlan;
}
