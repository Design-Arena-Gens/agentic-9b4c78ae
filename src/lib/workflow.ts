import { randomUUID } from "crypto";

import { fetchTrendingFootballEdits, MIN_VIEW_COUNT } from "@/lib/tikwm";
import {
  isTikTokPostingConfigured,
  submitClipToTikTok,
} from "@/lib/tiktokPoster";
import { downloadVideoAsBuffer } from "@/lib/videoDownloader";
import { getLatestRun, getRuns, recordRun } from "@/lib/state";
import { ClipCandidate, WorkflowRun } from "@/types";

interface WorkflowOptions {
  limit?: number;
  dryRun?: boolean;
  autopost?: boolean;
  source?: WorkflowRun["source"];
}

export async function runDailyWorkflow(
  options: WorkflowOptions = {},
): Promise<WorkflowRun> {
  const {
    limit = 6,
    dryRun = false,
    autopost = true,
    source = "manual",
  } = options;

  const clips = await fetchTrendingFootballEdits({
    count: limit,
    allowCached: dryRun,
  });

  const run: WorkflowRun = {
    id: randomUUID(),
    triggeredAt: new Date(),
    source,
    dryRun,
    autopostAttempted: autopost,
    autopostEnabled: autopost && !dryRun && isTikTokPostingConfigured(),
    selectedClips: clips,
    postedClips: [],
    skippedClips: [],
    notes: clips.length
      ? `Collected ${clips.length} clips with ≥ ${MIN_VIEW_COUNT.toLocaleString()} views`
      : "No clips met the criteria.",
  };

  if (run.autopostEnabled) {
    for (const clip of clips) {
      try {
        const buffer = await downloadVideoAsBuffer(clip.videoUrl);
        const postedClip = await submitClipToTikTok(clip, buffer);
        run.postedClips.push(postedClip);
      } catch (error) {
        run.skippedClips.push(clip);
        const reason =
          error instanceof Error ? error.message : "Unknown upload failure";
        run.error = reason;
        // continue attempting remaining clips
      }
    }
  } else {
    run.skippedClips = clips;
    if (!isTikTokPostingConfigured() && autopost && !dryRun) {
      run.error = "TikTok credentials missing; posting skipped.";
    }
  }

  recordRun(run);

  return run;
}

export async function getDashboardSnapshot(): Promise<{
  trending: ClipCandidate[];
  lastRun: WorkflowRun | undefined;
  history: WorkflowRun[];
}> {
  const [trending, lastRun, history] = await Promise.all([
    fetchTrendingFootballEdits({ count: 6, allowCached: true }),
    Promise.resolve(getLatestRun()),
    Promise.resolve(getRuns()),
  ]);

  return { trending, lastRun, history };
}
