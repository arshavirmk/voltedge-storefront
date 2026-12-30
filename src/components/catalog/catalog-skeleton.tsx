export function CatalogSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-9" aria-hidden="true">
      <div className="hidden space-y-6 rounded-2xl border border-slate-200 bg-white p-5 lg:block">
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="h-8 w-full animate-pulse rounded-lg bg-slate-100" />
        ))}
        <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
        <div className="h-28 w-full animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div>
        <div className="h-11 w-full animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-4 h-14 w-full animate-pulse rounded-2xl bg-slate-200" />
        <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="aspect-[4/5] w-full animate-pulse bg-slate-200" />
              <div className="space-y-2.5 p-4">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
