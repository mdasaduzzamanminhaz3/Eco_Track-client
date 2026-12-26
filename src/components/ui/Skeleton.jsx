/* Layout-shaped loading skeletons. Every data surface renders one of
   these while fetching so the page keeps its final shape — no spinners,
   no blank space, no invented numbers. Pulse respects
   prefers-reduced-motion via the global rule in index.css. */

export function SkeletonBlock({ className = "h-4 w-full" }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function SkeletonRegion({ label = "Loading", className = "", children }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={className}>
      {children}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

/* Ledger/table rows: label left, value right, hairline dividers. */
export function SkeletonRows({ rows = 4, label = "Loading" }) {
  return (
    <SkeletonRegion label={label} className="ledger">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-3.5">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-9 w-9 shrink-0" />
            <div>
              <SkeletonBlock className="h-3.5 w-32" />
              <SkeletonBlock className="mt-1.5 h-3 w-20" />
            </div>
          </div>
          <SkeletonBlock className="h-4 w-14 shrink-0" />
        </div>
      ))}
    </SkeletonRegion>
  );
}

/* Stat ledger band: mono numeral + label per cell. */
export function SkeletonStats({ cells = 4, label = "Loading statistics" }) {
  return (
    <SkeletonRegion
      label={label}
      className="grid grid-cols-2 border-y border-line lg:grid-cols-4"
    >
      {Array.from({ length: cells }).map((_, i) => (
        <div
          key={i}
          className="border-line px-4 py-5 odd:border-r sm:px-6 lg:border-r lg:last:border-r-0"
        >
          <SkeletonBlock className="h-7 w-20" />
          <SkeletonBlock className="mt-2.5 h-3 w-24" />
        </div>
      ))}
    </SkeletonRegion>
  );
}

export function SkeletonCards({ cards = 3, label = "Loading" }) {
  return (
    <SkeletonRegion label={label} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="card p-5">
          <SkeletonBlock className="h-9 w-9" />
          <SkeletonBlock className="mt-4 h-4 w-2/3" />
          <SkeletonBlock className="mt-2 h-3 w-full" />
          <SkeletonBlock className="mt-1.5 h-3 w-4/5" />
        </div>
      ))}
    </SkeletonRegion>
  );
}

/* Page-shaped fallback for route-level Suspense. */
export function PageSkeleton({ label = "Loading page" }) {
  return (
    <SkeletonRegion label={label} className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <SkeletonBlock className="h-3 w-28" />
      <SkeletonBlock className="mt-3 h-9 w-72 max-w-full" />
      <SkeletonBlock className="mt-3 h-4 w-96 max-w-full" />
      <div className="mt-8">
        <SkeletonStats />
      </div>
      <div className="mt-8">
        <SkeletonRows rows={4} label={label} />
      </div>
    </SkeletonRegion>
  );
}
