import { DbNotConfigured, listScenarios, saveScenario } from "@/lib/db";
import { validateWorkload } from "@/lib/engine";

export const dynamic = "force-dynamic";

function fail(e: unknown) {
  if (e instanceof DbNotConfigured) return Response.json({ error: e.message }, { status: 503 });
  console.error(e);
  return Response.json({ error: "The database could not be reached. Try again in a moment (free databases wake up slowly)." }, { status: 503 });
}

export async function GET() {
  try {
    return Response.json(await listScenarios());
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: Request) {
  let body: { name?: unknown; workload?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be valid JSON." }, { status: 400 });
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 1 || name.length > 80) return Response.json({ error: "Give the scenario a name of 1 to 80 characters." }, { status: 422 });
  const parsed = validateWorkload(body.workload);
  if (!parsed.ok) return Response.json({ error: "Invalid workload.", details: parsed.errors }, { status: 422 });
  try {
    const s = await saveScenario(name, parsed.value);
    return Response.json({ id: s.id, url: `/scenario/${s.id}` }, { status: 201 });
  } catch (e) {
    return fail(e);
  }
}
