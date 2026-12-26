import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* Crafted SVG visuals that explain the product — no stock photos.
   Line style: ink strokes, signal-orange route, pine hub. Colors come
   from CSS variables so diagrams work in light and dark mode. */

/* Pickup route diagram: house -> stops -> hub, drawn like a dispatch map. */
export function RouteDiagram({ className = "", tone = "ink" }) {
  const reduce = useReducedMotion();
  const routeId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const line = tone === "paper" ? "#ece8dc" : "var(--ink)";
  const faint = tone === "paper" ? "rgba(236,232,220,0.35)" : "var(--line)";
  const label = tone === "paper" ? "#9db3a4" : "var(--muted)";
  return (
    <svg
      viewBox="0 0 520 300"
      role="img"
      aria-label="Diagram: a recycler route from your home, through neighbourhood stops, to a recycling hub"
      className={`h-auto w-full ${className}`}
    >
      {/* street grid */}
      {[60, 120, 180, 240].map((y) => (
        <line key={`h${y}`} x1="0" y1={y} x2="520" y2={y} stroke={faint} strokeWidth="1" />
      ))}
      {[80, 160, 240, 320, 400, 480].map((x) => (
        <line key={`v${x}`} x1={x} y1="0" x2={x} y2="300" stroke={faint} strokeWidth="1" />
      ))}
      {/* route: draws itself home -> doorstep stops -> hub, then a
          pickup marker travels the same journey on a gentle loop */}
      <path
        d="M70 235 H170 V160 H285 V95 H420"
        fill="none"
        stroke={faint}
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray="2 7"
      />
      <motion.path
        id={routeId}
        d="M70 235 H170 V160 H285 V95 H420"
        fill="none"
        stroke="#e4572e"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 1.6, ease: "easeInOut" }}
      />
      {!reduce && (
        <circle r="6" fill="#e4572e" stroke="var(--surface)" strokeWidth="2.5">
          <animateMotion dur="7s" repeatCount="indefinite" begin="1.2s">
            <mpath href={`#${routeId}`} />
          </animateMotion>
        </circle>
      )}
      {/* house */}
      <g stroke={line} strokeWidth="2.4" fill="none" strokeLinejoin="round">
        <path d="M48 235v-26l22-18 22 18v26" />
        <path d="M62 235v-14h16v14" />
      </g>
      <circle cx="70" cy="235" r="5" fill="#e4572e" />
      <text x="70" y="262" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.5" fill={label}>
        YOUR HOME
      </text>
      {/* stops */}
      {[
        [170, 160],
        [285, 160],
        [285, 95],
      ].map(([x, y], i) => (
        <g key={i}>
          <motion.circle
            cx={x}
            cy={y}
            r="6"
            fill="var(--surface)"
            stroke={line}
            strokeWidth="2.4"
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            style={{ transformOrigin: `${x}px ${y}px` }}
            transition={{ delay: 0.45 + i * 0.4, duration: 0.35, ease: "easeOut" }}
          />
          <circle cx={x} cy={y} r="2" fill={line} />
        </g>
      ))}
      <text x="228" y="148" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.5" fill={label}>
        DOORSTEP WEIGH-IN
      </text>
      {/* hub */}
      <g>
        <rect x="420" y="62" width="66" height="66" fill="none" stroke={line} strokeWidth="2.4" />
        <path d="M420 84h66M442 62v66M464 62v66" stroke={faint} strokeWidth="1.5" />
        <circle cx="420" cy="95" r="5" fill="#e4572e" />
      </g>
      <text x="453" y="152" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.5" fill={label}>
        HUB
      </text>
      {/* scale / weigh note */}
      <g stroke={line} strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M120 262h54M132 262l6-14h18l6 14" />
      </g>
      <text x="188" y="266" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.5" fill={label}>
        WEIGHED AT YOUR DOOR
      </text>
    </svg>
  );
}

const CATEGORY_PATHS = {
  plastic:
    "M10 3h4M10.5 3v3.2c0 .6-.3 1.1-.8 1.5C8.9 8.3 8.5 9.1 8.5 10v9a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2v-9c0-.9-.4-1.7-1.2-2.3-.5-.4-.8-.9-.8-1.5V3M8.5 13h7",
  paper:
    "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  glass:
    "M9 3h6M10 3v4.5c0 .8-.4 1.5-1 2-.7.6-1 1.4-1 2.3V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-7.2c0-.9-.3-1.7-1-2.3-.6-.5-1-1.2-1-2V3M8 15h8",
  metal:
    "M7 6c0-1.1 2.2-2 5-2s5 .9 5 2v12c0 1.1-2.2 2-5 2s-5-.9-5-2zM7 6c0 1.1 2.2 2 5 2s5-.9 5-2M7 12c0 1.1 2.2 2 5 2s5-.9 5-2",
  organic:
    "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z M2 21c0-3 1.85-5.96 5-8",
  "e-waste":
    "M4 8h13v8H4zM17 11h3v2h-3M11 9.5 9.5 12.5h3L11 15.5",
};

/* Line icon per waste category, matched by name from the API. */
export function CategoryIcon({ name = "", size = 26, className = "" }) {
  const key = name.toLowerCase().replace(/\s+/g, "-");
  const path =
    CATEGORY_PATHS[key] ||
    CATEGORY_PATHS[Object.keys(CATEGORY_PATHS).find((k) => key.includes(k))] ||
    "M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={path} />
    </svg>
  );
}

/* Hero backdrop: a full-bleed dispatch-map texture — street grid plus
   two collection routes that slowly draw themselves behind the hero
   copy. Low opacity pine/orange so text contrast stays perfect in both
   themes; static when the user prefers reduced motion. */
export function HeroBackdrop() {
  const reduce = useReducedMotion();
  const route = (d, stroke, opacity, duration, delay) => (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeOpacity={opacity}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reduce ? false : { pathLength: 0 }}
      animate={
        reduce
          ? { pathLength: 1 }
          : { pathLength: [0, 1, 1], opacity: [0.4, 1, 1] }
      }
      transition={
        reduce
          ? { duration: 0 }
          : {
              duration,
              delay,
              repeat: Infinity,
              repeatDelay: 5,
              times: [0, 0.55, 1],
              ease: "easeInOut",
            }
      }
    />
  );
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 560"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {[70, 140, 210, 280, 350, 420, 490].map((y) => (
        <line key={`h${y}`} x1="0" y1={y} x2="1200" y2={y} stroke="var(--line)" strokeWidth="1" />
      ))}
      {[100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100].map((x) => (
        <line key={`v${x}`} x1={x} y1="0" x2={x} y2="560" stroke="var(--line)" strokeWidth="1" />
      ))}
      {route("M-20 470 H260 V330 H520 V190 H820 V90 H1220", "var(--primary)", 0.16, 13, 0)}
      {route("M-20 120 H180 V250 H430 V400 H720 V500 H1220", "#e4572e", 0.15, 15, 2.5)}
      {[
        [260, 330],
        [520, 190],
        [820, 90],
        [180, 250],
        [430, 400],
        [720, 500],
      ].map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r="5"
          fill="var(--canvas)"
          stroke={i < 3 ? "var(--primary)" : "#e4572e"}
          strokeOpacity="0.45"
          strokeWidth="2.5"
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ transformOrigin: `${x}px ${y}px` }}
          transition={{ delay: 0.8 + i * 0.7, duration: 0.4, ease: "easeOut" }}
        />
      ))}
    </svg>
  );
}
