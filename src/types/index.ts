export interface TikwmVideo {
  video_id: string;
  region: string;
  title: string;
  cover: string;
  ai_dynamic_cover: string | null;
  origin_cover: string;
  duration: number;
  play: string;
  wmplay: string;
  size: number;
  wm_size: number;
  music: string;
  music_info?: {
    id?: string;
    title?: string;
    play?: string;
    cover?: string;
    author?: string;
    original?: boolean;
    duration?: number;
    album?: string;
  };
  play_count: number;
  digg_count: number;
  comment_count: number;
  share_count: number;
  download_count: number;
  create_time: number;
  anchors?: unknown;
  anchors_extras?: string;
  is_ad: boolean;
  commerce_info?: Record<string, unknown>;
  commercial_video_info?: string;
  item_comment_settings?: number;
  mentioned_users?: string;
  author?: {
    id?: string;
    unique_id?: string;
    nickname?: string;
    avatar?: string;
  };
  is_top?: number;
}

export interface ClipCandidate {
  id: string;
  title: string;
  author: {
    id?: string;
    name?: string;
    avatar?: string;
  };
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  shareCount: number;
  commentCount: number;
  createdAt: Date;
  videoUrl: string;
  watermarkedUrl: string;
  coverUrl: string;
  altCoverUrl?: string | null;
  musicTitle?: string;
  musicAuthor?: string;
}

export interface PostedClip extends ClipCandidate {
  publishId: string;
  status: "submitted" | "scheduled";
}

export interface WorkflowRun {
  id: string;
  triggeredAt: Date;
  source: "manual" | "cron" | "api";
  dryRun: boolean;
  autopostAttempted: boolean;
  autopostEnabled: boolean;
  selectedClips: ClipCandidate[];
  postedClips: PostedClip[];
  skippedClips: ClipCandidate[];
  notes?: string;
  error?: string;
}

export interface CronExecutionResult {
  run: WorkflowRun;
  message: string;
}
