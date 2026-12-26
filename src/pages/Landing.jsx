import { Fragment, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Ic } from "../components/ui/Icons";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { CategoryIcon, RouteDiagram } from "../components/ui/Visuals";
import { SkeletonBlock, SkeletonRegion, SkeletonRows, SkeletonStats } from "../components/ui/Skeleton";
import { useAuthContext } from "../hooks/useAuthContext";
import apiClient from "../services/api-client";
import { asList, dedupeCategories } from "../services/api-utils";
import { Footer } from "./Landing/Footer";
import { initialsOf } from "../components/ui/user-utils";
import { CountUp, Reveal } from "../components/ui/Reveal";

const NAV_LINKS = [
  { label: "How it works", href: "#how" },
  { label: "What we collect", href: "#collect" },
  { label: "Hubs", href: "#hubs" },
  { label: "Leaderboard", href: "#leaderboard" },
  { label: "For recyclers", href: "#recyclers" },
];

function useLandingData() {
  const [data, setData] = useState({ stats: null, categories: null, hubs: null, leaders: null });
  const [failed, setFailed] = useState({});
  useEffect(() => {
    let active = true;
    const load = (key, url, pick = (d) => d) =>
      apiClient
        .get(url)
        .then((res) => active && setData((d) => ({ ...d, [key]: pick(res.data) })))
        .catch(() => active && setFailed((f) => ({ ...f, [key]: true })));
    load("stats", "/stats/");
    load("categories", "/waste-categories/", (d) => dedupeCategories(asList(d)));
    load("hubs", "/hubs/", asList);
    load("leaders", "/rewards/leaderboard/", asList);
    return () => {
      active = false;
    };
  }, []);
  return { data, failed };
}

function SectionHead({ no, title, note }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="eyebrow">
          {no} — {title}
        </p>
        <h2 className="mt-2 text-3xl font-extrabold text-ink sm:text-4xl">{title}</h2>
      </div>
      {note && <p className="max-w-sm text-sm leading-relaxed text-muted">{note}</p>}
    </div>
  );
}

function LoadError({ what }) {
  return (
    <p className="border border-line bg-surface px-4 py-5 text-sm text-muted" role="alert">
      Could not load {what} right now. Check your connection and refresh the page.
    </p>
  );
}


function FaqItem({ q, a, open, onToggle }) {
  return (
    <div className="py-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 py-2 text-left font-display text-[17px] font-bold text-ink"
      >
        {q}
        <span
          aria-hidden="true"
          className={`num shrink-0 text-accent transition-transform duration-300 ${open ? "rotate-45" : ""}`}
        >
          +
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-3xl pb-4 text-sm leading-relaxed text-muted">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Landing() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav link for the section currently on screen.
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.querySelector(l.href)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Mobile menu: Escape closes it.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const { data, failed } = useLandingData();
  const { stats, categories, hubs, leaders } = data;
  const pickupTarget = user ? "/pickups" : "/register";

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Navbar: one clear bar. Live numbers live in the hero ledger;
          the primary action is unmissable in both auth states. */}
      <header
        className={`sticky top-0 z-50 border-b bg-canvas transition-shadow duration-300 ${
          scrolled ? "border-line shadow-[0_1px_0_var(--line),0_10px_28px_-18px_rgba(28,36,32,0.35)]" : "border-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-6xl items-center gap-4 px-4 transition-[height] duration-300 sm:px-6 lg:gap-8 ${
            scrolled ? "h-16" : "h-[76px]"
          }`}
        >
          <Logo className="shrink-0 [&_span]:text-[22px]" />
          <nav className="hidden items-center gap-7 text-[15px] font-medium text-muted lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.href;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  aria-current={active ? "true" : undefined}
                  className={`group relative py-2 transition-colors hover:text-ink ${active ? "font-semibold text-ink" : ""}`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-accent transition-transform duration-300 group-hover:scale-x-100 ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {user ? (
              <>
                <span
                  className="hidden h-11 w-11 items-center justify-center rounded-md bg-primary font-display text-[13px] font-extrabold text-on-primary md:flex"
                  aria-hidden="true"
                >
                  {initialsOf(user)}
                </span>
                <Link to="/dashboard" className="btn-primary px-4 sm:px-5">
                  Dashboard <Ic n="arrow" s={15} />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden min-h-11 items-center rounded-md px-3 text-[15px] font-semibold text-ink transition-colors hover:bg-soft sm:flex"
                >
                  Log in
                </Link>
                <button
                  type="button"
                  onClick={() => navigate(pickupTarget)}
                  className="btn-accent px-4 sm:px-5"
                >
                  Schedule pickup
                </button>
              </>
            )}
            <button
              type="button"
              className="icon-btn lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <Ic n={menuOpen ? "x" : "menu"} s={18} />
            </button>
          </div>
        </div>
        <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-line bg-surface lg:hidden"
            aria-label="Mobile"
          >
            <ul className="divide-y divide-line">
              {NAV_LINKS.map((link, i) => (
                <motion.li
                  key={link.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.25, ease: "easeOut" }}
                >
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-14 items-center gap-3 px-4 text-base font-semibold text-ink transition-colors hover:bg-soft"
                  >
                    <span className="num text-xs font-semibold text-accent">0{i + 1}</span>
                    {link.label}
                    <span className="ml-auto text-muted">
                      <Ic n="arrow" s={15} />
                    </span>
                  </a>
                </motion.li>
              ))}
              <li className="grid gap-2.5 p-4">
                {user ? (
                  <Link to="/dashboard" className="btn-primary w-full" onClick={() => setMenuOpen(false)}>
                    Dashboard <Ic n="arrow" s={15} />
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-accent w-full"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate(pickupTarget);
                      }}
                    >
                      Schedule pickup
                    </button>
                    <Link to="/login" className="btn-outline w-full" onClick={() => setMenuOpen(false)}>
                      Log in
                    </Link>
                  </>
                )}
              </li>
            </ul>
          </motion.nav>
        )}
        </AnimatePresence>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero */}
        <section className="grid gap-10 border-b border-line py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <p className="eyebrow">Waste pickup — Dhaka</p>
            <h1 className="mt-4 text-[42px] leading-[1.02] font-extrabold text-balance sm:text-6xl">
              Schedule a pickup. We weigh it at your door.
            </h1>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted">
              A verified recycler collects your sorted waste, weighs it in front of you, and
              you earn points for every kilogram. 500 points buys a voucher. No fee for
              households.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => navigate(pickupTarget)} className="btn-accent px-6">
                Schedule a pickup <Ic n="arrow" s={16} c="#fff" />
              </button>
              <a href="#collect" className="btn-outline px-6">
                What we collect
              </a>
            </div>
            <p className="mt-8 border-t border-line pt-4 font-mono text-[11px] leading-relaxed tracking-[0.08em] text-muted uppercase">
              {hubs
                ? `Hubs in ${hubs.map((h) => (h.address || "").split(",")[0]).filter(Boolean).join(" · ")}`
                : "Hubs across Dhaka"}
              {"  "}·{"  "}Sat–Thu collection
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 0.61, 0.36, 1] }}
            className="border border-line bg-surface"
          >
            <div className="grid-pattern-paper p-4 sm:p-6">
              <RouteDiagram />
            </div>
            {stats ? (
              <dl className="grid grid-cols-3 divide-x divide-line border-t border-line">
                {[
                  [Number(stats.total_waste_kg || 0), 1, " kg", "Collected"],
                  [Number(stats.co2_saved_kg || 0), 1, " kg", "CO₂ avoided"],
                  [Number(stats.registered_users ?? 0), 0, "", "Households"],
                ].map(([value, decimals, suffix, label]) => (
                  <div key={label} className="px-4 py-4">
                    <dd className="num text-lg font-semibold text-ink sm:text-xl">
                      <CountUp value={value} decimals={decimals} suffix={suffix} />
                    </dd>
                    <dt className="mt-0.5 font-mono text-[10px] tracking-[0.1em] text-muted uppercase">
                      {label}
                    </dt>
                  </div>
                ))}
              </dl>
            ) : failed.stats ? (
              <p className="border-t border-line px-4 py-4 text-sm text-muted">
                Service numbers are unavailable right now.
              </p>
            ) : (
              <SkeletonRegion
                label="Loading service numbers"
                className="grid grid-cols-3 divide-x divide-line border-t border-line"
              >
                {[0, 1, 2].map((i) => (
                  <div key={i} className="px-4 py-4">
                    <SkeletonBlock className="h-6 w-16" />
                    <SkeletonBlock className="mt-2 h-3 w-20" />
                  </div>
                ))}
              </SkeletonRegion>
            )}
          </motion.div>
        </section>

        {/* Stats ledger band */}
        <section aria-label="Service numbers" className="py-10">
          {stats ? (
            <dl className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
              {[
                [Number(stats.collected_pickups ?? 0), 0, "", "Pickups collected"],
                [Number(stats.total_waste_kg || 0), 1, " kg", "Waste diverted"],
                [Number(stats.co2_saved_kg || 0), 1, " kg", "CO₂ emissions avoided"],
                [Number(stats.green_points_issued ?? 0), 0, "", "Points issued"],
              ].map(([value, decimals, suffix, label], i) => (
                <div
                  key={label}
                  className={`border-line px-4 py-5 sm:px-6 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b lg:border-b-0" : ""} ${i < 3 ? "lg:border-r" : ""}`}
                >
                  <dd className="num text-3xl font-semibold text-ink"><CountUp value={value} decimals={decimals} suffix={suffix} /></dd>
                  <dt className="mt-1.5 font-mono text-[11px] tracking-[0.1em] text-muted uppercase">
                    {label}
                  </dt>
                </div>
              ))}
            </dl>
          ) : failed.stats ? (
            <LoadError what="service numbers" />
          ) : (
            <SkeletonStats />
          )}
        </section>

        {/* 01 How it works — step flow with drawn arrows, same route
            language as the hero journey: home -> weigh-in -> hub -> voucher */}
        <section id="how" className="scroll-mt-24 border-t border-line py-14">
          <SectionHead no="01" title="How it works" />
          <ol className="grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:gap-0">
            {[
              {
                icon: "package",
                title: "Schedule a pickup",
                body: "Pick a category, estimate the weight, give your address. Keep plastic, paper, glass and metal in separate bags if you can.",
              },
              {
                icon: "location",
                title: "We come and weigh",
                body: "A verified recycler accepts the job and weighs the bags at your door, in front of you. That actual weight sets your points.",
              },
              {
                icon: "trophy",
                title: "Points credited",
                body: "Points land in your wallet as soon as the pickup is marked collected, at the category rate per kilogram.",
              },
              {
                icon: "check",
                title: "Redeem a voucher",
                body: "Every 500 points can be redeemed from your dashboard for a voucher code. Your wallet keeps the full history.",
              },
            ].map((step, i) => (
              <Fragment key={step.title}>
                <motion.li
                  key={step.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ delay: i * 0.14, duration: 0.4, ease: "easeOut" }}
                  className="border border-line bg-surface p-6 transition-colors hover:border-ink/35"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center border border-line bg-canvas text-primary">
                      <Ic n={step.icon} s={22} />
                    </span>
                    <span className="num text-sm font-semibold text-accent">
                      Step {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                </motion.li>
                {i < 3 && (
                  <li key={`arrow-${i}`} aria-hidden="true" className="flex items-center justify-center">
                    {/* desktop: horizontal drawn arrow */}
                    <svg viewBox="0 0 56 24" className="hidden h-6 w-14 lg:block" fill="none">
                      <motion.path
                        d="M2 12 H44"
                        stroke="#e4572e"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="1 6"
                        initial={{ pathLength: 0, opacity: 0 }}
                        whileInView={{ pathLength: 1, opacity: 1 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ delay: 0.25 + i * 0.14, duration: 0.45, ease: "easeOut" }}
                      />
                      <motion.path
                        d="M38 5 L47 12 L38 19"
                        stroke="#e4572e"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        initial={{ opacity: 0, x: -6 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ delay: 0.55 + i * 0.14, duration: 0.3, ease: "easeOut" }}
                      />
                    </svg>
                    {/* mobile: downward arrow */}
                    <svg viewBox="0 0 24 40" className="h-10 w-6 lg:hidden" fill="none" aria-hidden="true">
                      <motion.path
                        d="M12 2 V30"
                        stroke="#e4572e"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="1 6"
                        initial={{ pathLength: 0, opacity: 0 }}
                        whileInView={{ pathLength: 1, opacity: 1 }}
                        viewport={{ once: true, margin: "-40px" }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                      <path d="M5 24 L12 33 L19 24" stroke="#e4572e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  </li>
                )}
              </Fragment>
            ))}
          </ol>
        </section>

        {/* 02 What we collect */}
        <section id="collect" className="scroll-mt-24 border-t border-line py-14">
          <SectionHead
            no="02"
            title="What we collect"
            note="Rates are set per category. Points are paid on the actual weight at your door, not the estimate."
          />
          {categories ? (
            categories.length ? (
              <Reveal><div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <article key={cat.id} className="flex items-start gap-4 bg-surface p-5 transition-colors hover:bg-soft/60">
                    <span className="border border-line bg-canvas p-2.5 text-primary">
                      <CategoryIcon name={cat.name} size={26} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-ink">{cat.name}</h3>
                      <p className="num mt-1 text-sm text-muted">
                        <span className="font-semibold text-accent">{cat.points_multiplier} pts</span>{" "}
                        / kg · {cat.carbon_multiplier} kg CO₂ / kg
                      </p>
                    </div>
                  </article>
                ))}
              </div></Reveal>
            ) : (
              <p className="border border-line bg-surface px-4 py-5 text-sm text-muted">
                No categories are listed yet.
              </p>
            )
          ) : failed.categories ? (
            <LoadError what="categories" />
          ) : (
            <SkeletonRegion
              label="Loading categories"
              className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-start gap-4 bg-surface p-5">
                  <SkeletonBlock className="h-12 w-12 shrink-0" />
                  <div className="flex-1">
                    <SkeletonBlock className="h-5 w-24" />
                    <SkeletonBlock className="mt-2 h-3.5 w-36" />
                  </div>
                </div>
              ))}
            </SkeletonRegion>
          )}
        </section>

        {/* 03 Hubs */}
        <section id="hubs" className="scroll-mt-24 border-t border-line py-14">
          <SectionHead
            no="03"
            title="Hubs near you"
            note="Collected waste is sorted at these hubs. Your pickup is routed to the nearest one that accepts the category."
          />
          {hubs ? (
            hubs.length ? (
              <div className="ledger bg-surface px-4 sm:px-5">
                {hubs.map((hub) => (
                  <article
                    key={hub.id}
                    className="-mx-4 grid gap-1 px-4 py-4 transition-colors hover:bg-soft/60 sm:-mx-5 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-center sm:gap-4 sm:px-5"
                  >
                    <h3 className="font-display text-[17px] font-bold text-ink">{hub.name}</h3>
                    <p className="text-sm text-muted">{hub.address}</p>
                    <p className="text-sm text-muted">Accepts: {hub.accepted_categories}</p>
                    <p className="num text-[13px] text-muted">{hub.opening_hours}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="border border-line bg-surface px-4 py-5 text-sm text-muted">
                No hubs are listed yet.
              </p>
            )
          ) : failed.hubs ? (
            <LoadError what="hubs" />
          ) : (
            <SkeletonRows rows={4} label="Loading hubs" />
          )}
        </section>

        {/* 04 Leaderboard */}
        <section id="leaderboard" className="scroll-mt-24 border-t border-line py-14">
          <SectionHead
            no="04"
            title="Leaderboard"
            note="Ranked by total points earned from collected pickups. Updated as pickups are completed."
          />
          {leaders ? (
            leaders.length ? (
              <div className="ledger bg-surface px-4 sm:px-5">
                {leaders.slice(0, 5).map((row) => (
                  <div key={row.id} className="-mx-4 flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-soft/60 sm:-mx-5 sm:px-5">
                    <span
                      className={`num w-8 text-lg font-semibold ${row.rank === 1 ? "text-accent" : "text-muted"}`}
                    >
                      {String(row.rank).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium text-ink">{row.name}</span>
                    <span className="num hidden text-sm text-muted sm:block">
                      {Number(row.total_carbon_saved || 0).toFixed(1)} kg CO₂
                    </span>
                    <span className="num text-[15px] font-semibold text-ink">
                      {row.total_points} pts
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="border border-line bg-surface px-4 py-5 text-sm text-muted">
                No points on the board yet. The first collected pickup takes rank 01.
              </p>
            )
          ) : failed.leaders ? (
            <LoadError what="the leaderboard" />
          ) : (
            <SkeletonRows rows={5} label="Loading leaderboard" />
          )}
          <p className="mt-4 text-sm">
            <Link to="/leaderboard" className="font-semibold text-primary underline underline-offset-4 hover:text-accent">
              Full leaderboard
            </Link>
          </p>
        </section>

        {/* 05 For recyclers */}
        <section id="recyclers" className="scroll-mt-24 pb-14">
          <div className="grid-pattern bg-rail px-5 py-10 text-rail-ink sm:px-10 sm:py-12 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <div>
              <p className="eyebrow">05 — For recyclers</p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                Collect on a route, not door to door guessing.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-rail-muted">
                Register as a recycler and, once approved, you see pending pickups near your
                hub with category and estimated weight. Accept a job, collect it, record the
                actual weight. Customer address and phone stay hidden until you accept.
              </p>
              <button
                type="button"
                onClick={() => navigate(user ? "/dashboard" : "/register")}
                className="btn-accent mt-7 px-6"
              >
                {user ? "Open your dashboard" : "Register as a recycler"}
              </button>
            </div>
            <ul className="mt-8 divide-y divide-rail-line border-y border-rail-line lg:mt-0">
              {[
                ["Approval first", "New recycler accounts are reviewed before they can see customer jobs."],
                ["Address after accept", "Exact address, phone and notes unlock only on jobs you accept."],
                ["Chat in the app", "Message the customer about timing without sharing your number."],
              ].map(([title, body]) => (
                <li key={title} className="py-4">
                  <h3 className="font-display text-[17px] font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-rail-muted">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 06 FAQ */}
        <section id="faq" className="scroll-mt-24 border-t border-line py-14">
          <SectionHead no="06" title="Questions" />
          <div className="ledger bg-surface px-4 sm:px-5">
            {[
              [
                "What does a pickup cost?",
                "Nothing for households. You earn points instead of paying a fee. Points come from the actual weight and the category rate listed above.",
              ],
              [
                "How is the weight decided?",
                "The recycler weighs the bags at your door and records the actual weight in the app. Your estimate only helps them plan the route — points are paid on the actual weight.",
              ],
              [
                "What are points worth?",
                "Every 500 points can be redeemed from your dashboard for a voucher code. Your wallet shows your balance and every credit and redemption.",
              ],
              [
                "Which areas do you cover?",
                hubs
                  ? `Pickups are routed to hubs in ${hubs.map((h) => (h.address || "").split(",")[0]).filter(Boolean).join(", ")}. If your area is not listed, register anyway — coverage follows demand.`
                  : "Pickups are routed to the nearest hub that accepts the category. Hub locations are listed above.",
              ],
              [
                "When will the recycler come?",
                "After a recycler accepts your request, you can chat in the app to fix a time. Collection runs Saturday to Thursday, matching hub hours.",
              ],
            ].map(([q, a], i) => (
              <FaqItem
                key={q}
                q={q}
                a={a}
                open={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
              />
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="pb-16">
          <div className="flex flex-wrap items-center justify-between gap-5 border border-ink bg-accent px-5 py-8 text-white sm:px-10">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">Your next bag is worth points.</h2>
              <p className="mt-1.5 text-sm text-white/85">
                Book a pickup in under two minutes. Weighing happens at your door.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(pickupTarget)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-rail px-6 py-3 text-sm font-semibold text-rail-ink transition-colors hover:bg-ink"
            >
              Schedule a pickup <Ic n="arrow" s={16} c="#ece8dc" />
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
