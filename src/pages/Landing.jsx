import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Ic } from "../components/ui/Icons";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { useAuthContext } from "../hooks/useAuthContext";
import { ImpactSection } from "./Landing/ImpactSection";
import { Footer } from "./Landing/Footer";
import { FeaturesSection } from "./Landing/Features";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Impact", href: "#impact" },
  { label: "Leaderboard", href: "/leaderboard", route: true },
];

function HeroPreview() {
  const rows = [
    { icon: "recycle", label: "Plastic · 4.2 kg", status: "Collected" },
    { icon: "package", label: "Paper · 12.4 kg", status: "Accepted" },
    { icon: "leaf", label: "Organic · 2.1 kg", status: "Pending" },
  ];
  return (
    <div className="card relative p-5 sm:p-6" aria-hidden="true">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted">Your eco impact</p>
          <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-ink">
            128.4 kg <span className="text-sm font-semibold text-primary dark:text-accent">diverted</span>
          </p>
        </div>
        <span className="badge">
          <Ic n="trend" s={13} /> +12.4%
        </span>
      </div>

      <div className="mb-5">
        <div className="mb-1.5 flex justify-between text-xs text-muted">
          <span>Sustainability score</span>
          <span className="font-semibold text-primary dark:text-accent">780 / 1000</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-soft">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            initial={{ width: 0 }}
            animate={{ width: "78%" }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.3 }}
          />
        </div>
      </div>

      <ul className="divide-y divide-line">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
              <Ic n={row.icon} s={16} />
            </span>
            <span className="flex-1 text-sm font-medium text-ink">{row.label}</span>
            <span
              className={
                row.status === "Collected"
                  ? "rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary dark:text-accent"
                  : "rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-semibold text-muted"
              }
            >
              {row.status}
            </span>
          </li>
        ))}
      </ul>

      <div className="absolute -top-3 -right-2 hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-md sm:flex">
        <Ic n="recycle" s={13} c="#059669" /> 94% recycled
      </div>
      <div className="absolute -bottom-3 -left-2 hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-md sm:flex">
        <Ic n="location" s={13} c="#059669" /> Route optimized
      </div>
    </div>
  );
}

export function Landing() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-line bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />

          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex" aria-label="Main">
            {NAV_LINKS.map((link) =>
              link.route ? (
                <Link key={link.label} to={link.href} className="transition-colors hover:text-ink">
                  {link.label}
                </Link>
              ) : (
                <a key={link.label} href={link.href} className="transition-colors hover:text-ink">
                  {link.label}
                </a>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <button type="button" onClick={() => navigate("/dashboard")} className="btn-primary px-4 py-2">
                Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="btn-ghost hidden px-3 py-2 sm:inline-flex"
                >
                  Sign in
                </button>
                <button type="button" onClick={() => navigate("/register")} className="btn-primary px-4 py-2">
                  Get started
                </button>
              </>
            )}
            <button
              type="button"
              className="icon-btn md:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Ic n={menuOpen ? "x" : "menu"} s={18} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-line bg-surface px-4 py-3 md:hidden" aria-label="Mobile">
            <ul className="space-y-1 text-sm font-medium">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  {link.route ? (
                    <Link
                      to={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-muted transition-colors hover:bg-soft hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-muted transition-colors hover:bg-soft hover:text-ink"
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
              {!user && (
                <li>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-muted transition-colors hover:bg-soft hover:text-ink"
                  >
                    Sign in
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero */}
        <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <span className="badge">
              <Ic n="leaf" s={13} /> Smart waste logistics
            </span>
            <h1 className="mt-5 text-4xl leading-[1.12] font-extrabold tracking-tight text-balance sm:text-5xl">
              Turn your waste into{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                measurable impact
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
              Schedule a pickup, get matched with a verified local recycler, and watch every
              kilogram turn into CO₂ savings and Green Points — tracked live on your dashboard.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {user ? (
                <button type="button" onClick={() => navigate("/dashboard")} className="btn-primary px-6 py-3">
                  Go to dashboard <Ic n="arrow" s={16} c="#fff" />
                </button>
              ) : (
                <>
                  <button type="button" onClick={() => navigate("/register")} className="btn-primary px-6 py-3">
                    Launch platform <Ic n="arrow" s={16} c="#fff" />
                  </button>
                  <button type="button" onClick={() => navigate("/login")} className="btn-outline px-6 py-3">
                    Sign in
                  </button>
                </>
              )}
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-muted">
              {["Verified recyclers", "Real-time tracking", "Green Points rewards"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Ic n="check" s={14} c="#059669" /> {item}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut", delay: 0.12 }}
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div
              className="absolute -inset-6 -z-10 rounded-[32px] bg-gradient-to-br from-accent-soft to-transparent opacity-70 dark:opacity-40"
              aria-hidden="true"
            />
            <HeroPreview />
          </motion.div>
        </section>

        <ImpactSection />
        <FeaturesSection />
      </main>

      <Footer />
    </div>
  );
}
