import { PROBLEM, ROLL_NO_FALLBACK, STUDENT_NAME } from "@/config/params";

export const dynamic = "force-dynamic";

/**
 * Deployed commit (first 7 chars): host-provided SHA first, then the SHA baked
 * in at build time by next.config.mjs, then "local" for a dev checkout.
 */
function commit(): string {
  const raw =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.RENDER_GIT_COMMIT ||
    process.env.RAILWAY_GIT_COMMIT_SHA ||
    process.env.CF_PAGES_COMMIT_SHA ||
    process.env.SOURCE_COMMIT ||
    process.env.GIT_COMMIT_SHA ||
    process.env.NEXT_PUBLIC_COMMIT_SHA ||
    "local";
  return raw.slice(0, 7);
}

export function GET() {
  return Response.json({
    roll_no: process.env.ROLL_NO || ROLL_NO_FALLBACK,
    problem: PROBLEM,
    commit: commit(),
    name: STUDENT_NAME,
    problem_statement: `Problem Statement ${PROBLEM}`,
    status: "ok",
  });
}
