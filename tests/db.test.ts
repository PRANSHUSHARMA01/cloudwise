import { beforeAll, describe, expect, it } from "vitest";
import { newDb } from "pg-mem";
import { getScenario, listScenarios, saveScenario, setPool } from "@/lib/db";
import { DEFAULT_WORKLOAD } from "@/lib/templates";
import { ruleParse } from "@/lib/parse";

describe("scenario storage (in-memory Postgres)", () => {
  beforeAll(() => {
    const { Pool } = newDb().adapters.createPg();
    setPool(new Pool());
  });
  it("saves, reads back and lists a scenario", async () => {
    const s = await saveScenario("ERP baseline", DEFAULT_WORKLOAD);
    expect(s.id).toMatch(/^[A-Za-z0-9_-]{8}$/);
    const back = await getScenario(s.id);
    expect(back?.name).toBe("ERP baseline");
    expect(back?.result.options.length).toBe(5);
    expect((await listScenarios()).some((x) => x.id === s.id)).toBe(true);
  });
  it("returns null for unknown or malformed ids", async () => {
    expect(await getScenario("nope1234")).toBeNull();
    expect(await getScenario("../etc")).toBeNull();
  });
});

describe("plain-English parser", () => {
  it("fills the form from a sentence", () => {
    const r = ruleParse("A food delivery app for 5,000 users, 300 GB of storage, 1 TB data out a month, needs root access");
    expect(r.template).toBe("food_delivery");
    expect(r.workload.users).toBe(5000);
    expect(r.workload.storageGb).toBe(300);
    expect(r.workload.dataOutGb).toBe(1024);
    expect(r.workload.needsOsControl).toBe(true);
  });
});
