/* Flat bar chart: pine bars, today's bar in signal orange, mono labels.
   (File name kept from v1; the old area chart is gone.) */
function AreaChart({ data = [], labels = [] }) {
  const W = 500;
  const H = 176;
  const px = 12;
  const top = 22;
  const bottom = 24;
  const safeData = data.map((v) => (Number.isFinite(v) ? v : 0));
  if (safeData.length === 0) return null;
  const max = Math.max(...safeData, 1);
  const slot = (W - px * 2) / safeData.length;
  const barW = Math.min(44, slot * 0.58);
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-44 w-full" role="img" aria-label="Points earned per day this week">
      {[0, 0.5, 1].map((v) => {
        const y = top + v * (H - top - bottom);
        return (
          <line key={v} x1={px} y1={y} x2={W - px} y2={y} stroke="var(--line)" strokeWidth="1" />
        );
      })}
      {safeData.map((v, i) => {
        const h = (v / max) * (H - top - bottom);
        const x = px + slot * i + (slot - barW) / 2;
        const y = H - bottom - h;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.max(h, v > 0 ? 3 : 0)}
              fill={i === todayIdx ? "var(--accent)" : "var(--primary)"}
            >
              <title>{`${labels[i] || ""}: ${v} points`}</title>
            </rect>
            {v > 0 && (
              <text
                x={x + barW / 2}
                y={y - 6}
                fill="var(--ink)"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                textAnchor="middle"
              >
                {v}
              </text>
            )}
            <text
              x={x + barW / 2}
              y={H - 6}
              fill={i === todayIdx ? "var(--accent)" : "var(--muted)"}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              textAnchor="middle"
            >
              {(labels[i] || "").toUpperCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default AreaChart;
