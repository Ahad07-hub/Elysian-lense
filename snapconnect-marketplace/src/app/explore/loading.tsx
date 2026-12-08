export default function ExploreLoading() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-[240px_1fr] animate-pulse">
      {/* Sidebar skeleton */}
      <aside className="hidden md:block space-y-3">
        <div className="h-10 w-full rounded-xl bg-neutral-200" />
        <div className="h-10 w-full rounded-xl bg-neutral-200" />
        <div className="h-10 w-full rounded-xl bg-neutral-200" />
        <div className="h-10 w-full rounded-xl bg-neutral-200" />
        <div className="h-10 w-full rounded-xl bg-neutral-200" />
        <div className="h-10 w-full rounded-full bg-neutral-300" />
      </aside>

      {/* Grid skeleton */}
      <section>
        <div className="h-8 w-48 rounded-xl bg-neutral-200 mb-2" />
        <div className="h-4 w-28 rounded bg-neutral-200 mb-6" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="h-44 w-full bg-neutral-200" />
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-neutral-200" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-28 rounded bg-neutral-200" />
                    <div className="h-3 w-16 rounded bg-neutral-200" />
                  </div>
                </div>
                <div className="h-3 w-full rounded bg-neutral-200" />
                <div className="h-8 w-full rounded-full bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
