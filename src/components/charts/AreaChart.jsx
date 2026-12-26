function AreaChart({ data = [], labels = [] }) {
  const W = 500;
  const H = 160;
  const px = 28;
  const py = 16;
  const E = "#10B981";
  const safeData = data.map((v) => (Number.isFinite(v) ? v : 0));
  const max = Math.max(...safeData, 1) * 1.1;
  const pts = safeData.map((v, i) => [
    px + (i / (safeData.length - 1 || 1)) * (W - px * 2),
    H - py - (v / max) * (H - py * 2),
  ]);
  if (pts.length === 0) return null;
  const lineD = "M " + pts.map(([x, y]) => `${x} ${y}`).join(" L ");
  const areaD = `M ${pts[0][0]} ${H - py} L ${pts.map(([x, y]) => `${x} ${y}`).join(" L ")} L ${pts[pts.length - 1][0]} ${H - py} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full" role="img" aria-label="Weekly points chart">
      <defs>
        <linearGradient id="eco-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={E} stopOpacity="0.28" />
          <stop offset="100%" stopColor={E} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((v) => {
        const y = py + v * (H - py * 2);
        return (
          <line key={v} x1={px} y1={y} x2={W - px} y2={y} stroke="var(--line)" strokeDasharray="4 4" />
        );
      })}
      {labels.map((l, i) => {
        const x = px + (i / (labels.length - 1 || 1)) * (W - px * 2);
        return (
          <text key={`${l}-${i}`} x={x} y={H - 2} fill="var(--muted)" fontSize="10" textAnchor="middle">
            {l}
          </text>
        );
      })}
      <path d={areaD} fill="url(#eco-area)" />
      <path d={lineD} fill="none" stroke={E} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill={E} stroke="var(--surface)" strokeWidth="2">
          <title>{`${labels[i] || ""}: ${safeData[i]}`}</title>
        </circle>
      ))}
    </svg>
  );
}

export default AreaChart;
