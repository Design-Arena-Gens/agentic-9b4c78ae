"use client";

import { useState, useTransition } from "react";

export function RunButton() {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    setMessage(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/run", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ dryRun: true }),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? "Failed to trigger collector.");
        }

        const payload = await response.json();
        setMessage(
          `Collected ${payload.run?.selectedClips?.length ?? 0} clips (dry run).`,
        );
      } catch (error) {
        const reason =
          error instanceof Error ? error.message : "Unexpected error";
        setMessage(reason);
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-emerald-600 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Collecting…" : "Run Daily Collector (dry)"}
      </button>
      {message ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{message}</p>
      ) : null}
    </div>
  );
}
