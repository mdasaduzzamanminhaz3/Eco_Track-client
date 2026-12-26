import { Link } from "react-router-dom";
import { Ic } from "./Icons";

export function Logo({ to = "/", compact = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label="EcoTrack home">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-accent to-primary text-white shadow-sm">
        <Ic n="leaf" s={17} c="#fff" />
      </span>
      {!compact && (
        <span className="text-[19px] font-extrabold tracking-tight text-ink">
          Eco<span className="text-primary dark:text-accent">Track</span>
        </span>
      )}
    </Link>
  );
}
