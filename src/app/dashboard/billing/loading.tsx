export default function Loading() {
  return (
    <div className="p-6 space-y-6">
      <div className="h-8 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      <div className="h-4 w-64 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
        ))}
      </div>
    </div>
  );
}
