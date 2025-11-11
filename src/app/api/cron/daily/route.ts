import { NextRequest } from "next/server";

import { runDailyWorkflow } from "@/lib/workflow";

function hasValidCronSecret(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return true;
  }
  const header = req.headers.get("x-cron-secret");
  return header === secret;
}

export async function POST(req: NextRequest) {
  if (!hasValidCronSecret(req)) {
    return new Response(JSON.stringify({ error: "Unauthorized cron attempt." }), {
      status: 401,
    });
  }

  const run = await runDailyWorkflow({
    dryRun: false,
    autopost: true,
    source: "cron",
  });

  return Response.json({ run });
}
