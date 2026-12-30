import { estimate, validateWorkload, type ElasticityTargetId } from "@/lib/engine";

export const dynamic = "force-dynamic";

const TARGETS = ["small", "medium", "large", "paas"];

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be valid JSON." }, { status: 400 });
  }
  const parsed = validateWorkload(body);
  if (!parsed.ok) return Response.json({ error: "Invalid workload.", details: parsed.errors }, { status: 422 });
  const t = (body as { target?: string }).target;
  const target = t && TARGETS.includes(t) ? (t as ElasticityTargetId) : undefined;
  return Response.json(estimate(parsed.value, target));
}

export function GET() {
  return Response.json({
    usage: "POST a workload as JSON to this URL.",
    example: { users: 800, curve: "24 numbers (req/s per hour)", storageGb: 200, dataOutGb: 150, needsOsControl: false, dataOnCampus: false },
  });
}
