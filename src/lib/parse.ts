import { TEMPLATES } from "./templates";
import type { Workload } from "./types";

export interface ParseResult {
  workload: Partial<Workload>;
  template: string;
  source: "ai" | "rules";
  note: string;
}

const toGb = (n: number, unit: string) => (unit.toLowerCase().startsWith("t") ? n * 1024 : n);

/** Built-in parser: works with no API key at all. */
export function ruleParse(text: string): ParseResult {
  const t = text.toLowerCase();
  const out: Partial<Workload> = {};

  const users = t.match(/(\d[\d,]*(?:\.\d+)?)\s*(k\b)?\s*(?:active\s+|daily\s+|concurrent\s+)?(users|students|people|customers|members|employees|riders|orders)/);
  if (users) out.users = Math.round(parseFloat(users[1].replace(/,/g, "")) * (users[2] ? 1000 : 1));

  for (const m of t.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(gb|tb)\b([^.,;]{0,24})/g)) {
    const gb = toGb(parseFloat(m[1].replace(/,/g, "")), m[2]);
    const before = t.slice(Math.max(0, (m.index ?? 0) - 24), m.index ?? 0);
    const ctx = before + " " + m[3];
    if (/(out|egress|transfer|download|bandwidth|traffic|serve)/.test(ctx)) out.dataOutGb = gb;
    else if (/(stor|data|database|files|photos|videos|documents)/.test(ctx) || out.storageGb === undefined) out.storageGb = gb;
  }

  if (/(os[- ]level|root access|custom os|full control|ssh|install (my|our) own|own (linux|windows) server|custom kernel)/.test(t)) out.needsOsControl = true;
  else if (/(no need for os|don'?t need os|managed|no server management)/.test(t)) out.needsOsControl = false;

  if (/(stay on campus|on[- ]campus|on[- ]premise|data (must|should|has to) (stay|remain)|inside (the )?campus|not leave)/.test(t)) out.dataOnCampus = true;
  if (/(other (startups|incubat)|incubat|shared with)/.test(t)) out.sharedWithIncubator = true;

  let template = "college_erp";
  if (/(food|delivery|restaurant|swiggy|zomato|order)/.test(t)) template = "food_delivery";
  else if (/(result|exam|admission|ticket|sale|launch|spike|viral)/.test(t)) template = "exam_results";
  else if (/(steady|flat|internal|constant|api|monitor)/.test(t)) template = "steady_api";
  else if (/(erp|college|campus|attendance|student)/.test(t)) template = "college_erp";
  out.curve = TEMPLATES[template].curve;
  if (out.users === undefined) out.users = TEMPLATES[template].users;

  return { workload: out, template, source: "rules", note: "Filled by the built-in keyword parser. Check each field before saving." };
}

/** Optional AI step: a free Hugging Face model, merged over the rule-based result. Never required. */
export async function aiParse(text: string): Promise<ParseResult> {
  const base = ruleParse(text);
  const token = process.env.HF_TOKEN;
  const model = process.env.HF_MODEL;
  if (!token || !model) return base;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    const res = await fetch("https://router.huggingface.co/v1/chat/completions", {
      method: "POST",
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: 200,
        temperature: 0,
        messages: [
          { role: "system", content: 'Extract a cloud workload from the text. Reply with JSON only: {"users":number,"storageGb":number,"dataOutGb":number,"needsOsControl":boolean,"dataOnCampus":boolean,"template":"college_erp"|"food_delivery"|"exam_results"|"steady_api"}. Omit fields not mentioned.' },
          { role: "user", content: text.slice(0, 1500) },
        ],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return base;
    const data = await res.json();
    const raw: string = data?.choices?.[0]?.message?.content ?? "";
    const json = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    const w: Partial<Workload> = { ...base.workload };
    if (Number.isFinite(json.users) && json.users > 0) w.users = Math.round(json.users);
    if (Number.isFinite(json.storageGb) && json.storageGb >= 0) w.storageGb = json.storageGb;
    if (Number.isFinite(json.dataOutGb) && json.dataOutGb >= 0) w.dataOutGb = json.dataOutGb;
    if (typeof json.needsOsControl === "boolean") w.needsOsControl = json.needsOsControl;
    if (typeof json.dataOnCampus === "boolean") w.dataOnCampus = json.dataOnCampus;
    let template = base.template;
    if (typeof json.template === "string" && TEMPLATES[json.template]) {
      template = json.template;
      w.curve = TEMPLATES[template].curve;
    }
    return { workload: w, template, source: "ai", note: "Filled by an AI model. Check each field before saving." };
  } catch {
    return base;
  }
}
