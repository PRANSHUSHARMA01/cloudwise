import type { Workload } from "./types";

/** 24 hourly values, requests per second, hour 0 = midnight. */
export const TEMPLATES: Record<string, { label: string; blurb: string; curve: number[]; users: number }> = {
  college_erp: {
    label: "College ERP",
    blurb: "Quiet nights, busy 9 to 5, small evening bump for results and fees.",
    users: 800,
    curve: [8, 5, 4, 4, 5, 12, 30, 90, 180, 240, 260, 220, 160, 190, 230, 210, 150, 90, 70, 80, 60, 40, 20, 12],
  },
  food_delivery: {
    label: "Food delivery",
    blurb: "Lunch rush and a big dinner peak, near-dead at 4 a.m.",
    users: 5000,
    curve: [60, 30, 15, 8, 6, 10, 25, 70, 120, 140, 220, 480, 560, 380, 190, 160, 210, 330, 520, 640, 700, 520, 300, 120],
  },
  exam_results: {
    label: "Exam results day",
    blurb: "Almost nothing, then a huge spike when results go live at 10.",
    users: 3000,
    curve: [3, 2, 2, 2, 2, 3, 5, 12, 40, 150, 780, 520, 260, 180, 120, 90, 70, 60, 50, 40, 25, 12, 6, 4],
  },
  steady_api: {
    label: "Steady internal API",
    blurb: "Flat all day. The case where fixed servers shine.",
    users: 200,
    curve: [90, 88, 85, 85, 86, 90, 95, 100, 105, 110, 110, 108, 106, 108, 110, 110, 108, 104, 100, 98, 96, 94, 92, 90],
  },
};

export const DEFAULT_WORKLOAD: Workload = {
  users: TEMPLATES.college_erp.users,
  curve: TEMPLATES.college_erp.curve,
  storageGb: 200,
  dataOutGb: 150,
  needsOsControl: false,
  dataOnCampus: false,
  sharedWithIncubator: false,
};
