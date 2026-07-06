export default function Loading() {
  return (
    <div className="p-6 space-y-6">
      <div className="h-8 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      <div className="h-4 w-80 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      <div className="grid h-[calc(100vh-16rem)] grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-700 dark:bg-zinc-800/20">
            <div className="mb-4 h-6 w-24 rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="space-y-3">
              {[1, 2].map((j) => (
                <div key={j} className="h-32 rounded-xl bg-zinc-100 dark:bg-zinc-800" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
