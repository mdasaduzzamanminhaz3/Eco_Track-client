import { motion } from "framer-motion";

function Gauge({ pct = 0 }) {
  const value = Math.min(100, Math.max(0, pct));
  const r = 50;
  const cx = 70;
  const cy = 70;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <svg width={140} height={140} viewBox="0 0 140 140" role="img" aria-label={`Score ${Math.round(value)} percent`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--soft)" strokeWidth="12" />
      <motion.circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#10B981"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDashoffset={circ / 4}
        initial={{ strokeDasharray: `0 ${circ}` }}
        animate={{ strokeDasharray: `${dash} ${circ - dash}` }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      <text x={cx} y={cy - 2} fill="var(--ink)" fontSize="24" fontWeight="800" textAnchor="middle">
        {Math.round(value)}%
      </text>
      <text x={cx} y={cy + 16} fill="var(--muted)" fontSize="10" textAnchor="middle">
        of next level
      </text>
    </svg>
  );
}

export default Gauge;
