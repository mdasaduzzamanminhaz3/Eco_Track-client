export function PageHeader({ title, accent, subtitle, action, eyebrow }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow-muted mb-1.5">{eyebrow}</p>}
        <h2 className="text-[24px] leading-tight font-extrabold text-ink sm:text-[28px]">
          {title}
          {accent && <span className="text-accent"> {accent}</span>}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
