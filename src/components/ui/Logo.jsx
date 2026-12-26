import { Link } from "react-router-dom";

/* EcoTrack brand mark: an ink square tile carrying a pickup route that
   loops back on itself — the loop reads as an "e" and as a collection
   route; the orange dot is the doorstep stop, the small leaf notch at
   the loop's end is the recycling cue. Geometric, readable at 16px.
   Tile/loop colors come from CSS variables so it works on paper, ink
   and dark surfaces; `tone="paper"` inverts it for dark panels. */
export function LogoMark({ size = 36, tone = "ink", className = "" }) {
  const tile = tone === "paper" ? "#f6f3ec" : "var(--ink)";
  const loop = tone === "paper" ? "#1c2420" : "var(--canvas)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="EcoTrack"
      className={`shrink-0 ${className}`}
    >
      <rect x="0" y="0" width="32" height="32" rx="5" fill={tile} />
      {/* route loop */}
      <path
        d="M22.5 11.5a7 7 0 1 0 1.8 6.2"
        fill="none"
        stroke={loop}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* crossbar of the e / route segment */}
      <path d="M9.5 16h12" stroke={loop} strokeWidth="3" strokeLinecap="round" />
      {/* doorstep stop */}
      <circle cx="24.3" cy="20.5" r="2.6" fill="#e4572e" />
    </svg>
  );
}

export function Logo({ to = "/", compact = false, tone = "ink", className = "", onClick }) {
  const wordInk = tone === "paper" ? "text-[#f6f3ec]" : "text-ink";
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 ${className}`}
      aria-label="EcoTrack home"
    >
      <LogoMark size={34} tone={tone} />
      {!compact && (
        <span
          className={`font-display text-[20px] font-extrabold tracking-[-0.03em] ${wordInk}`}
        >
          Eco<span className="text-accent">Track</span>
        </span>
      )}
    </Link>
  );
}
