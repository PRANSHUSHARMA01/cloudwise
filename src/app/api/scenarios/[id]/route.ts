import { DbNotConfigured, getScenario } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const s = await getScenario(id);
    if (!s) return Response.json({ error: "No scenario with that id." }, { status: 404 });
    return Response.json(s);
  } catch (e) {
    if (e instanceof DbNotConfigured) return Response.json({ error: e.message }, { status: 503 });
    console.error(e);
    return Response.json({ error: "The database could not be reached." }, { status: 503 });
  }
}
