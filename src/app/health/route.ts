import { ROLL_NO_FALLBACK } from "@/config/params";

export const dynamic = "force-dynamic";

export function GET() {
  const commit = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.RENDER_GIT_COMMIT || "local").slice(0, 7);
  return Response.json({ roll_no: process.env.ROLL_NO || ROLL_NO_FALLBACK, problem: 2, commit });
}
