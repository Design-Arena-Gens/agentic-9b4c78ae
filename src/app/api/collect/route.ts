import { fetchTrendingFootballEdits, MIN_VIEW_COUNT } from "@/lib/tikwm";

export const revalidate = 0;

export async function GET() {
  const clips = await fetchTrendingFootballEdits({
    count: 6,
    allowCached: false,
  });

  return Response.json({
    count: clips.length,
    minViewCount: MIN_VIEW_COUNT,
    clips,
  });
}
