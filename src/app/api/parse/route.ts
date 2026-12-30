import { aiParse } from "@/lib/parse";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { text?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body must be valid JSON." }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (text.length < 5) return Response.json({ error: "Describe the workload in at least a few words." }, { status: 422 });
  return Response.json(await aiParse(text));
}
