const STYLES = {
  COLLECTED: "bg-success-soft text-success border-success/30",
  ACCEPTED: "bg-soft text-ink border-line",
  PENDING: "bg-amber-soft text-amber border-amber/40",
  CANCELLED: "bg-danger-soft text-danger border-danger/25",
  CANCELED: "bg-danger-soft text-danger border-danger/25",
};

function Pill({ s }) {
  const key = String(s || "PENDING").toUpperCase();
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-[4px] border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap uppercase ${STYLES[key] || STYLES.PENDING}`}
    >
      {key}
    </span>
  );
}

export default Pill;
