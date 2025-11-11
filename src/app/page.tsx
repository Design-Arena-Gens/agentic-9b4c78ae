import { ClipCard } from "@/components/ClipCard";
import { RunButton } from "@/components/RunButton";
import { formatDateTime, formatLocaleNumber } from "@/lib/format";
import { MIN_VIEW_COUNT } from "@/lib/tikwm";
import { getDashboardSnapshot } from "@/lib/workflow";

export default async function Home() {
  const { trending, lastRun, history } = await getDashboardSnapshot();
  const autopostConfigured = Boolean(process.env.TIKTOK_ACCESS_TOKEN);

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-100 via-white to-zinc-100 text-zinc-900 dark:from-black dark:via-zinc-950 dark:to-black">
      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-16 sm:px-8 lg:px-12">
        <section className="flex flex-col gap-8 rounded-3xl bg-white/90 p-10 shadow-xl ring-1 ring-zinc-200 backdrop-blur-md dark:bg-zinc-950/80 dark:ring-zinc-800">
          <div className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
              Automated TikTok Ops
            </span>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Daily AI agent for viral football edits
            </h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Every day the agent scouts TikTok for the six highest-performing
              football edits with at least{" "}
              {formatLocaleNumber(MIN_VIEW_COUNT)} views, preps captions, and can
              auto-upload them to your account once credentials are provided.
            </p>
          </div>
          <div className="flex flex-col gap-6 rounded-2xl border border-dashed border-zinc-200 p-6 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1 text-sm">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Posting status
              </span>
              <span className="text-zinc-500 dark:text-zinc-400">
                {autopostConfigured
                  ? "TikTok credentials detected. Cron can publish automatically."
                  : "TikTok credentials missing. Runs execute in collection-only mode."}
              </span>
              {lastRun ? (
                <span className="text-xs text-zinc-400">
                  Last run: {formatDateTime(lastRun.triggeredAt)}
                </span>
              ) : (
                <span className="text-xs text-zinc-400">
                  The agent has not executed yet.
                </span>
              )}
            </div>
            <RunButton />
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <header className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
              Today&apos;s shortlisted clips
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Sourced from TikTok using the TikWM discovery API. Refreshes hourly
              and filtered to guarantee at least{" "}
              {formatLocaleNumber(MIN_VIEW_COUNT)} plays.
            </p>
          </header>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trending.map((clip) => (
              <ClipCard key={clip.id} clip={clip} />
            ))}
            {!trending.length ? (
              <div className="rounded-xl border border-zinc-200 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                No qualifying clips were discovered right now. Try running a
                manual collection.
              </div>
            ) : null}
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <header className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
              Agent history
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Recent workflow executions are preserved in-memory while the server
              is warm. Configure external storage if you need long-term logs.
            </p>
          </header>
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-900">
                  <th className="px-4 py-3 text-left font-semibold text-zinc-500">
                    Timestamp
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-zinc-500">
                    Source
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-zinc-500">
                    Mode
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-zinc-500">
                    Posted
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-zinc-500">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-900">
                {history.length ? (
                  history.map((run) => (
                    <tr key={run.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900">
                      <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                        {formatDateTime(run.triggeredAt)}
                      </td>
                      <td className="px-4 py-3 capitalize text-zinc-500 dark:text-zinc-400">
                        {run.source}
                      </td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                        {run.dryRun
                          ? "Collection only"
                          : run.autopostEnabled
                            ? "Autopost"
                            : "Collection"}
                      </td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                        {run.postedClips.length}/{run.selectedClips.length}
                      </td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                        {run.error ? `⚠️ ${run.error}` : run.notes ?? "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-zinc-500 dark:text-zinc-400"
                    >
                      No runs recorded yet. Trigger a collection to populate this
                      table.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
