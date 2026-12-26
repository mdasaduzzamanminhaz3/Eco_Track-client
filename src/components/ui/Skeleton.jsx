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

/* Full-screen app-shaped loading screen: compact app header, greeting,
   stat cards, list rows and the bottom tab bar on mobile; the regular
   page skeleton on desktop. Same silhouette as the loaded app so
   nothing jumps when data arrives. No fake numbers. */
export function AppSkeleton({ label = "Loading" }) {
  return (
    <div className="min-h-dvh bg-canvas" role="status" aria-busy="true" aria-label={label}>
      <header className="flex h-14 items-center gap-3 border-b border-line px-4 md:h-[68px] sm:px-6">
        <SkeletonBlock className="h-9 w-9 rounded-[8px]" />
        <SkeletonBlock className="h-4 w-24" />
        <div className="ml-auto flex gap-2">
          <SkeletonBlock className="h-10 w-10 rounded-[10px]" />
          <SkeletonBlock className="h-10 w-10 rounded-[10px]" />
        </div>
      </header>

      {/* Mobile app screen */}
      <div className="px-4 pt-6 pb-[calc(96px+env(safe-area-inset-bottom))] md:hidden" aria-hidden="true">
        <SkeletonBlock className="h-3 w-24" />
        <SkeletonBlock className="mt-2.5 h-7 w-56 max-w-full" />
        <div className="mt-6 grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-[14px] border border-line bg-surface p-4">
              <SkeletonBlock className="h-8 w-8 rounded-[8px]" />
              <SkeletonBlock className="mt-3 h-6 w-16" />
              <SkeletonBlock className="mt-2 h-3 w-20" />
            </div>
          ))}
        </div>
        <SkeletonBlock className="mt-7 h-5 w-32" />
        <div className="mt-3 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-4">
              <SkeletonBlock className="h-11 w-11 shrink-0 rounded-[10px]" />
              <div className="min-w-0 flex-1">
                <SkeletonBlock className="h-3.5 w-32" />
                <SkeletonBlock className="mt-2 h-3 w-44 max-w-full" />
              </div>
              <SkeletonBlock className="h-4 w-12 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Desktop page */}
      <div className="hidden md:block">
        <PageSkeleton label={label} />
      </div>

      {/* Bottom tab bar silhouette */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-16 grid-cols-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center justify-center gap-1.5">
              {i === 2 ? (
                <SkeletonBlock className="-mt-7 h-14 w-14 rounded-2xl border-4 border-canvas" />
              ) : (
                <>
                  <SkeletonBlock className="h-6 w-10 rounded-full" />
                  <SkeletonBlock className="h-2.5 w-9" />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">{label}…</span>
    </div>
  );
}
