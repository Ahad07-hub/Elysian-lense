export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 animate-pulse">
      {/* Hero skeleton */}
      <div className="max-w-2xl">
        <div className="h-6 w-48 rounded-full bg-neutral-200 mb-6" />
        <div className="h-12 w-full rounded-2xl bg-neutral-200 mb-4" />
        <div className="h-12 w-3/4 rounded-2xl bg-neutral-200 mb-4" />
        <div className="h-5 w-1/2 rounded-lg bg-neutral-200 mb-8" />
        <div className="h-20 w-full rounded-3xl bg-neutral-200" />
      </div>

      {/* Grid skeleton */}
      <div className="mt-20">
        <div className="h-8 w-60 rounded-xl bg-neutral-200 mb-6" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="h-48 w-full bg-neutral-200" />
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-neutral-200" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-32 rounded bg-neutral-200" />
                    <div className="h-3 w-20 rounded bg-neutral-200" />
                  </div>
                </div>
                <div className="h-3 w-full rounded bg-neutral-200" />
                <div className="h-8 w-full rounded-full bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
