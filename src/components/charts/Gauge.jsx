import { motion } from "framer-motion";

/* Progress ring in signal orange with a mono percentage. */
function Gauge({ pct = 0 }) {
  const value = Math.min(100, Math.max(0, pct));
  const r = 50;
  const cx = 70;
  const cy = 70;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <svg width={140} height={140} viewBox="0 0 140 140" role="img" aria-label={`${Math.round(value)} percent of the way to 1,000 points`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--soft)" strokeWidth="11" />
      <motion.circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="11"
        strokeDashoffset={circ / 4}
        initial={{ strokeDasharray: `0 ${circ}` }}
        animate={{ strokeDasharray: `${dash} ${circ - dash}` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
      <text
        x={cx}
        y={cy + 2}
        fill="var(--ink)"
        fontSize="25"
        fontWeight="600"
        fontFamily="IBM Plex Mono, monospace"
        textAnchor="middle"
      >
        {Math.round(value)}%
      </text>
      <text
        x={cx}
        y={cy + 20}
        fill="var(--muted)"
        fontSize="9"
        letterSpacing="1.5"
        fontFamily="IBM Plex Mono, monospace"
        textAnchor="middle"
      >
        OF 1,000 PTS
      </text>
    </svg>
  );
}

export default Gauge;
