## TikTok Football Agent

Autonomous Next.js agent that scouts TikTok each day, curates six viral football edits (≥ 500 000 views), and optionally uploads them to your account via the TikTok Open API.

The dashboard shows the most recent shortlist, agent execution history, and provides a one-click dry run. When environment credentials are present the `/api/cron/daily` endpoint can be wired to a Vercel Cron job to publish automatically.

### Key Features

- Discovers high-performing clips using the TikWM discovery API.
- Filters and ranks by view count and engagement, configurable threshold ready.
- Generates TikTok-ready captions with customizable hashtags.
- Supports fully automated posting via TikTok Content Posting (init → upload → submit workflow).
- Secure cron endpoint protected by `CRON_SECRET`; manual autoposting protected by `RUNNER_TOKEN`.
- Tailwind-powered dashboard with live status, history, and manual dry-run trigger.

### Running Locally

```bash
npm install
npm run dev
```

### Required Environment Variables

Create a `.env.local` file and provide:

```bash
# Required for autopost
TIKTOK_ACCESS_TOKEN=...
# Optional but recommended (TikTok client key improves rate limiting)
TIKTOK_CLIENT_KEY=...

# Optional configuration
TIKTOK_DEFAULT_HASHTAGS=football,edit,fyp
RUNNER_TOKEN=super-secret-token       # protects POST /api/run (non-dry mode)
CRON_SECRET=another-secret-token      # protects POST /api/cron/daily
```

Without `TIKTOK_ACCESS_TOKEN` the workflow executes in collection-only mode and never attempts to publish.

### Manual Execution

```bash
# Dry run (no token required)
curl -X POST https://localhost:3000/api/run -H "Content-Type: application/json" -d '{"dryRun":true}'

# Autopost (requires RUNNER_TOKEN and TikTok credentials)
curl -X POST https://localhost:3000/api/run \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer super-secret-token" \
  -d '{"dryRun":false}'
```

### Cron Automation (Vercel)

Add a scheduled job pointing to `/api/cron/daily` and include the `x-cron-secret` header that matches `CRON_SECRET`.

```json
{
  "schedule": "0 9 * * *",
  "request": {
    "method": "POST",
    "url": "https://agentic-9b4c78ae.vercel.app/api/cron/daily",
    "headers": {
      "x-cron-secret": "@cron-secret"
    }
  }
}
```

Set `cron-secret` in Vercel environment variables.

### Deployment

The project is optimized for Vercel:

```bash
npm run build
VERCEL_TOKEN=... vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-9b4c78ae
```

After deployment complete, verify with:

```bash
curl https://agentic-9b4c78ae.vercel.app
```
