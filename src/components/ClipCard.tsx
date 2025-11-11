import Image from "next/image";
import Link from "next/link";

import { formatCompactNumber } from "@/lib/format";
import { ClipCandidate } from "@/types";

type ClipCardProps = {
  clip: ClipCandidate;
};

export function ClipCard({ clip }: ClipCardProps) {
  return (
    <article className="group flex flex-col rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
      <div className="relative aspect-video w-full overflow-hidden rounded-t-xl">
        <Image
          src={clip.coverUrl}
          alt={clip.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(min-width: 1024px) 280px, 100vw"
          priority={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-90" />
        <div className="absolute bottom-2 left-2 flex items-center gap-2 text-xs font-medium text-white">
          <span className="rounded-full bg-black/60 px-2 py-1">
            {clip.durationSeconds}s
          </span>
          <span className="rounded-full bg-black/60 px-2 py-1">
            {formatCompactNumber(clip.viewCount)} views
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-col gap-1">
          <h3 className="line-clamp-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {clip.title}
          </h3>
          {clip.author.name ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              @{clip.author.name}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span>❤️ {formatCompactNumber(clip.likeCount)}</span>
          <span>💬 {formatCompactNumber(clip.commentCount)}</span>
          <span>🔁 {formatCompactNumber(clip.shareCount)}</span>
        </div>
        <div className="mt-auto flex gap-3 text-sm">
          <Link
            href={clip.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-full bg-zinc-900 px-4 py-2 text-center font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Watch Clip
          </Link>
          <Link
            href={clip.watermarkedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-full border border-zinc-200 px-4 py-2 text-center font-semibold text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
          >
            WM Clip
          </Link>
        </div>
      </div>
    </article>
  );
}
