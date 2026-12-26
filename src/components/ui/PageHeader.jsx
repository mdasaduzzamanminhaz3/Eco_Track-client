export function PageHeader({ title, accent, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[22px] font-extrabold tracking-tight text-ink sm:text-2xl">
          {title}
          {accent && <span className="text-primary dark:text-accent"> {accent}</span>}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
