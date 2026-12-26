import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ic } from "./Icons";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { RouteDiagram } from "./Visuals";
import { SkeletonBlock, SkeletonRegion } from "./Skeleton";
import apiClient from "../../services/api-client";

/* Split auth shell: ink panel with the route diagram and live service
   numbers on desktop; compact brand header above the form on mobile. */
export function AuthLayout({ title, subtitle, children, footer }) {
  const [stats, setStats] = useState(null);
  const [statsFailed, setStatsFailed] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .get("/stats/")
      .then((res) => active && setStats(res.data))
      .catch(() => active && setStatsFailed(true));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1fr_1.1fr]">
      <aside className="grid-pattern hidden bg-rail p-10 text-rail-ink lg:flex lg:flex-col">
        <Logo tone="paper" />
        <div className="mt-14 max-w-md">
          <p className="eyebrow">Waste pickup — Bangladesh</p>
          <h2 className="mt-3 text-[34px] leading-[1.08] font-extrabold">
            We weigh it at your door. You earn points per kilogram.
          </h2>
        </div>
        <div className="mt-10 border border-rail-line bg-rail-soft/60 p-5">
          <RouteDiagram tone="paper" />
        </div>
        <div className="mt-auto pt-10">
          {stats ? (
            <dl className="grid grid-cols-3 divide-x divide-rail-line border-y border-rail-line">
              {[
                [`${Number(stats.total_waste_kg || 0).toFixed(1)} kg`, "Collected"],
                [`${stats.recycling_hubs ?? 0}`, "Hubs"],
                [`${stats.green_points_issued ?? 0}`, "Points issued"],
              ].map(([value, label]) => (
                <div key={label} className="px-4 py-4 first:pl-0">
                  <dd className="num text-xl font-semibold">{value}</dd>
                  <dt className="mt-0.5 font-mono text-[10px] tracking-[0.1em] text-rail-muted uppercase">
                    {label}
                  </dt>
                </div>
              ))}
            </dl>
          ) : statsFailed ? (
            <p className="border-y border-rail-line py-4 font-mono text-[11px] tracking-[0.08em] text-rail-muted uppercase">
              Collection Sat–Thu · Points paid on actual weight
            </p>
          ) : (
            <SkeletonRegion
              label="Loading service numbers"
              className="grid grid-cols-3 divide-x divide-rail-line border-y border-rail-line"
            >
              {[0, 1, 2].map((i) => (
                <div key={i} className="px-4 py-4 first:pl-0">
                  <SkeletonBlock className="h-6 w-16 bg-rail-soft" />
                  <SkeletonBlock className="mt-2 h-3 w-20 bg-rail-soft" />
                </div>
              ))}
            </SkeletonRegion>
          )}
        </div>
      </aside>

      <main className="relative flex min-h-dvh flex-col lg:min-h-0">
        {/* Mobile app header: back, brand, theme — no tab bar on auth,
            like a real app's sign-in screen. */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line bg-canvas px-2 lg:hidden">
          <Link
            to="/"
            aria-label="Back to home"
            className="flex h-11 w-11 items-center justify-center rounded-[10px] text-ink transition-colors active:bg-soft"
          >
            <Ic n="chevron-left" s={20} />
          </Link>
          <Logo className="[&_span]:text-[19px]" />
          <span className="ml-auto">
            <ThemeToggle />
          </span>
        </header>
        <div className="absolute top-4 right-4 hidden lg:block">
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-start justify-center px-4 py-6 sm:px-6 lg:items-center lg:py-10">
        <div className="w-full max-w-md">
          <div className="rounded-[14px] border border-line bg-surface p-5 sm:p-8 lg:rounded-none">
            <h1 className="text-[26px] font-extrabold text-ink">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-muted">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-5 pb-[env(safe-area-inset-bottom)] text-center text-sm text-muted">{footer}</div>}
        </div>
        </div>
      </main>
    </div>
  );
}

export function PasswordInput({ id, error, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        className={`input pr-12 ${error ? "input-error" : ""}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-soft hover:text-ink"
      >
        <Ic n={visible ? "eye-off" : "eye"} s={17} />
      </button>
    </div>
  );
}

export function SubmitButton({ loading, loadingText, children }) {
  return (
    <button type="submit" disabled={loading} className="btn-primary w-full py-3">
      {loading ? (
        <>
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current"
            aria-hidden="true"
          />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
