import { ClipCandidate, TikwmVideo } from "@/types";

const TIKWM_BASE_URL = "https://www.tikwm.com/api";
const DEFAULT_KEYWORDS = ["football edit", "football highlights", "soccer edit"];
const MIN_VIEW_COUNT = 500_000;

interface TikwmResponse<T> {
  code: number;
  msg: string;
  data: T;
}

interface TikwmSearchResponse {
  videos: TikwmVideo[];
}

const ONE_HOUR_IN_MS = 1000 * 60 * 60;

/**
 * Lightweight in-memory cache so we do not spam the public TikWM endpoint
 * while developing locally. Vercel's serverless cold starts will reset this.
 */
const trendingCache = new Map<
  string,
  { timestamp: number; data: ClipCandidate[] }
>();

function buildUrl(path: string, params: Record<string, string | number>) {
  const search = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)]),
  );
  return `${TIKWM_BASE_URL}/${path}?${search.toString()}`;
}

async function callTikwm(path: string, params: Record<string, string | number>) {
  const url = buildUrl(path, params);
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    const message = `TikWM request failed with status ${response.status}`;
    throw new Error(message);
  }

  const payload = (await response.json()) as TikwmResponse<TikwmSearchResponse>;

  if (payload.code !== 0) {
    throw new Error(`TikWM returned error: ${payload.msg}`);
  }

  return payload.data.videos ?? [];
}

function normaliseVideo(video: TikwmVideo): ClipCandidate {
  return {
    id: video.video_id,
    title: video.title,
    author: {
      id: video.author?.id,
      name: video.author?.nickname ?? video.author?.unique_id,
      avatar: video.author?.avatar,
    },
    durationSeconds: video.duration,
    viewCount: video.play_count,
    likeCount: video.digg_count,
    shareCount: video.share_count,
    commentCount: video.comment_count,
    createdAt: new Date(video.create_time * 1000),
    videoUrl: video.play,
    watermarkedUrl: video.wmplay,
    coverUrl: video.cover,
    altCoverUrl: video.ai_dynamic_cover ?? video.origin_cover,
    musicTitle: video.music_info?.title,
    musicAuthor: video.music_info?.author,
  };
}

function sortByEngagement(a: ClipCandidate, b: ClipCandidate) {
  if (b.viewCount !== a.viewCount) {
    return b.viewCount - a.viewCount;
  }
  return b.likeCount - a.likeCount;
}

export async function fetchTrendingFootballEdits(
  {
    count = 6,
    allowCached = true,
  }: { count?: number; allowCached?: boolean } = { count: 6, allowCached: true },
): Promise<ClipCandidate[]> {
  const cacheKey = `football-${count}`;
  const existing = trendingCache.get(cacheKey);
  if (allowCached && existing && Date.now() - existing.timestamp < ONE_HOUR_IN_MS) {
    return existing.data;
  }

  const collectedVideos: TikwmVideo[] = [];

  for (const keyword of DEFAULT_KEYWORDS) {
    const videos = await callTikwm("feed/search", {
      keywords: keyword,
      count: Math.max(count * 4, 24),
    });
    collectedVideos.push(...videos);
  }

  const dedupedById = new Map<string, TikwmVideo>();
  for (const video of collectedVideos) {
    dedupedById.set(video.video_id, video);
  }

  const filtered = Array.from(dedupedById.values())
    .map(normaliseVideo)
    .filter((video) => video.viewCount >= MIN_VIEW_COUNT)
    .sort(sortByEngagement)
    .slice(0, count);

  trendingCache.set(cacheKey, { timestamp: Date.now(), data: filtered });

  return filtered;
}

export { MIN_VIEW_COUNT };
