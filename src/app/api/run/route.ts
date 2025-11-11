import { NextRequest } from "next/server";

import { runDailyWorkflow } from "@/lib/workflow";

function isAuthorized(req: NextRequest, expectedToken?: string | null): boolean {
  if (!expectedToken) {
    return false;
  }

  const header = req.headers.get("authorization");
  if (!header) {
    return false;
  }

  const [, token] = header.split(" ");
  return token === expectedToken;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const dryRun = body?.dryRun !== false;

  const runnerToken = process.env.RUNNER_TOKEN;

  if (!dryRun && !isAuthorized(req, runnerToken)) {
    return new Response(
      JSON.stringify({
        error: "Unauthorized. Provide a valid bearer token or run in dry mode.",
      }),
      { status: 401 },
    );
  }

  const run = await runDailyWorkflow({
    dryRun,
    autopost: !dryRun,
    source: dryRun ? "manual" : "api",
  });

  return Response.json({ run });
}
