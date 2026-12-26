const STYLES = {
  COLLECTED: "bg-accent-soft text-primary dark:text-accent border-accent/30",
  ACCEPTED: "bg-soft text-ink border-line",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
  CANCELLED: "bg-danger-soft text-danger border-danger/25",
  CANCELED: "bg-danger-soft text-danger border-danger/25",
};

function Pill({ s }) {
  const key = String(s || "PENDING").toUpperCase();
  const label = key.charAt(0) + key.slice(1).toLowerCase();
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${STYLES[key] || STYLES.PENDING}`}
    >
      {label}
    </span>
  );
}

export default Pill;
