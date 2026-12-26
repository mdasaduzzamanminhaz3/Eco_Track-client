import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Ic } from "../components/ui/Icons";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { HeroBackdrop } from "../components/ui/Visuals";
import { SkeletonBlock, SkeletonRegion } from "../components/ui/Skeleton";
import { BottomSheet, TabBar } from "../components/ui/MobileNav";
import { CountUp, Reveal } from "../components/ui/Reveal";
import { useAuthContext } from "../hooks/useAuthContext";
import { displayNameOf, initialsOf } from "../components/ui/user-utils";
import apiClient from "../services/api-client";
import { Footer } from "./Landing/Footer";
import { founderImage } from "../assets/founder-image";

const NAV = [
  { label: "How it works", to: "/#how" },
  { label: "What we collect", to: "/#collect" },
  { label: "Leaderboard", to: "/#leaderboard" },
  { label: "For recyclers", to: "/#recyclers" },
  { label: "About us", to: "/about", active: true },
];

const PURPOSE = [
  {
    icon: "location",
    title: "Recycling from every doorstep",
    body: "No trip to a scrap shop, no guessing where sorted waste should go. A household schedules a pickup and a verified recycler comes to the door.",
  },
  {
    icon: "trend",
    title: "Fair earning, both sides",
    body: "Households earn points for every kilogram at published rates. Recyclers get organized jobs near them instead of door-to-door guessing.",
  },
  {
    icon: "leaf",
    title: "Less waste in landfill",
    body: "Plastic, paper, glass, metal, organic and e-waste sorted at home means more of it is actually recycled — and less CO₂ in the air.",
  },
];

const VALUES = [
  {
    icon: "chart",
    title: "Weighed in front of you",
    body: "The actual weight at your door sets your points. Rates per kilogram are published before you book, not decided after.",
  },
  {
    icon: "shield",
    title: "Verified recyclers",
    body: "Recyclers are approved before they can accept jobs, and your exact address is shared only after a recycler accepts your pickup.",
  },
  {
    icon: "check",
    title: "Points you can use",
    body: "Every 500 points redeems for a voucher code from your dashboard, with the full history in your wallet.",
  },
];

function SectionHead({ title, note }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-8">
      <h2 className="text-[26px] font-extrabold text-ink sm:text-4xl">{title}</h2>
      {note && <p className="max-w-sm text-sm leading-relaxed text-muted">{note}</p>}
    </div>
  );
}

/* Arrow that draws itself between the problem and the solution. */
function FlowArrow() {
  const reduce = useReducedMotion();
  return (
    <div className="flex items-center justify-center py-2 lg:py-0" aria-hidden="true">
      <svg viewBox="0 0 64 24" className="h-6 w-16 rotate-90 lg:rotate-0" fill="none">
        <motion.path
          d="M2 12 H54"
          stroke="#e4572e"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: reduce ? 0 : 0.7, ease: "easeOut" }}
        />
        <motion.path
          d="M46 4 L58 12 L46 20"
          stroke="#e4572e"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ opacity: reduce ? 1 : 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.6 }}
        />
      </svg>
    </div>
  );
}

export function About() {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuthContext();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsFailed, setStatsFailed] = useState(false);
  const pickupTarget = user ? "/pickups" : "/register";

  useEffect(() => {
    const prev = document.title;
    document.title = "About us — EcoTrack";
    return () => {
      document.title = prev;
    };
  }, []);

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

  const onTab = (key) => {
    if (key === "home") navigate("/");
    else if (key === "collect") navigate("/#collect");
    else if (key === "board") navigate("/#leaderboard");
    else if (key === "pickup") navigate(pickupTarget);
    else if (key === "more") setSheetOpen(true);
  };

  const handleLogout = () => {
    logoutUser();
    setSheetOpen(false);
    navigate("/", { replace: true });
  };

  const sheetLinks = [
    ["/#how", "package", "How it works"],
    ["/#collect", "recycle", "What we collect"],
    ["/#leaderboard", "trophy", "Leaderboard"],
    ["/#recyclers", "location", "For recyclers"],
    ["/#faq", "chat", "Questions"],
    ["/about", "leaf", "About us"],
  ];

  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas pb-[calc(64px+env(safe-area-inset-bottom))] text-ink md:pb-0">
      <header className="sticky top-0 z-50 border-b border-line bg-canvas">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6 md:h-[76px] md:gap-4 lg:gap-8">
          <Logo className="shrink-0 [&_span]:text-[19px] md:[&_span]:text-[22px]" />
          <nav className="hidden items-center gap-7 text-[15px] font-medium text-muted lg:flex" aria-label="Main">
            {NAV.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                aria-current={link.active ? "page" : undefined}
                className={`group relative py-2 transition-colors hover:text-ink ${link.active ? "font-semibold text-ink" : ""}`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-accent transition-transform duration-300 group-hover:scale-x-100 ${
                    link.active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {user ? (
              <Link to="/dashboard" className="btn-accent hidden px-5 md:inline-flex">
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex min-h-11 items-center rounded-md px-2.5 text-[15px] font-semibold text-ink transition-colors hover:bg-soft sm:px-3"
                >
                  Log in
                </Link>
                <button
                  type="button"
                  onClick={() => navigate(pickupTarget)}
                  className="btn-accent hidden px-5 md:inline-flex"
                >
                  Schedule pickup
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
            className="max-w-3xl"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
              About EcoTrack
            </p>
            <h1 className="mt-3 text-[34px] leading-[1.05] font-extrabold text-balance sm:text-6xl">
              Waste has value. We help Bangladesh collect it.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:mt-5 md:text-[17px]">
              EcoTrack connects households with verified recyclers. You sort your waste and
              schedule a pickup, we weigh it at your door, and you earn points for every
              kilogram — growing area by area across Bangladesh.
            </p>
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Who we are */}
        <section className="py-10 md:py-16" aria-labelledby="who-we-are">
          <Reveal>
            <SectionHead title="Who we are" />
          </Reveal>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <Reveal className="space-y-4 text-[15px] leading-relaxed text-muted md:text-base">
              <p>
                EcoTrack is a waste-pickup platform built in Bangladesh, for Bangladesh. On one
                side are households with sorted plastic, paper, glass, metal, organic waste and
                e-waste sitting at home. On the other side are recyclers who collect that waste
                and move it to recycling hubs.
              </p>
              <p>
                Before EcoTrack, the two sides found each other by chance — a recycler walking
                door to door, a household waiting for someone to pass by, and a price decided on
                the spot. We replaced the guessing with a simple route: schedule, collect, weigh,
                earn.
              </p>
              <p>
                The platform handles the whole journey — booking, recycler matching, doorstep
                weighing, points, vouchers, chat and a leaderboard — so recycling becomes a
                habit, not a chore.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="divide-y divide-line border-y border-line">
                {[
                  ["Households", "Schedule pickups and earn points per kilogram"],
                  ["Verified recyclers", "Accept jobs near them and collect on a route"],
                  ["Recycling hubs", "Where collected waste is sorted and recycled"],
                ].map(([title, body]) => (
                  <li key={title} className="flex items-start gap-3 py-4">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-soft text-primary">
                      <Ic n="recycle" s={17} />
                    </span>
                    <span>
                      <span className="block font-display text-[15px] font-bold text-ink">{title}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted">{body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* Purpose */}
        <section className="border-t border-line py-10 md:py-16" aria-labelledby="our-purpose">
          <Reveal>
            <SectionHead
              title="Our purpose"
              note="Three things EcoTrack exists to do — for households, for recyclers, and for the country."
            />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PURPOSE.map((card, i) => (
              <Reveal key={card.title} delay={i * 0.08}>
                <article className="h-full border border-line bg-surface p-5 transition-transform duration-300 hover:-translate-y-1 md:p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
                    <Ic n={card.icon} s={20} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Problem -> solution */}
        <section className="border-t border-line py-10 md:py-16" aria-label="The problem and our answer">
          <Reveal>
            <SectionHead title="From mixed waste to measured value" />
          </Reveal>
          <div className="grid items-stretch gap-2 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
            <Reveal>
              <article className="h-full border border-line bg-surface p-5 md:p-6">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  The problem
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">
                  Sorted waste still ends up mixed
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Households separate plastic and paper, then have nowhere reliable to send it.
                  It gets mixed again, dumped, or burned — and the people who collect recyclables
                  work without a route, a fair price, or any record of what they collected.
                </p>
              </article>
            </Reveal>
            <FlowArrow />
            <Reveal delay={0.15}>
              <article className="h-full border border-primary bg-surface p-5 md:p-6">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
                  The EcoTrack way
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">
                  Pickup, weigh, points — on record
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  A verified recycler collects from your door, weighs each category in front of
                  you, and points land in your wallet at published rates. Every kilogram is
                  counted, so the impact is real and visible.
                </p>
              </article>
            </Reveal>
          </div>
        </section>

        {/* Live impact */}
        <section className="border-t border-line py-10 md:py-16" aria-label="Our impact so far">
          <Reveal>
            <SectionHead title="Impact so far" note="Live numbers from the platform — updated as pickups are collected." />
          </Reveal>
          {stats ? (
            <dl className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
              {[
                [Number(stats.collected_pickups ?? 0), 0, "", "Pickups collected"],
                [Number(stats.total_waste_kg || 0), 1, " kg", "Waste diverted"],
                [Number(stats.co2_saved_kg || 0), 1, " kg", "CO₂ emissions avoided"],
                [Number(stats.green_points_issued ?? 0), 0, "", "Points issued"],
              ].map(([value, decimals, suffix, label]) => (
                <div key={label} className="border-line px-4 py-5 odd:border-r lg:border-r lg:last:border-r-0">
                  <dd className="num text-2xl font-semibold text-ink sm:text-3xl">
                    <CountUp value={value} decimals={decimals} suffix={suffix} />
                  </dd>
                  <dt className="mt-1 font-mono text-[10px] tracking-[0.1em] text-muted uppercase">{label}</dt>
                </div>
              ))}
            </dl>
          ) : statsFailed ? (
            <p className="border border-line bg-surface px-4 py-5 text-sm text-muted" role="alert">
              Live impact numbers are unavailable right now. Check your connection and refresh.
            </p>
          ) : (
            <SkeletonRegion label="Loading impact numbers" className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="px-4 py-5">
                  <SkeletonBlock className="h-8 w-20" />
                  <SkeletonBlock className="mt-2 h-3 w-24" />
                </div>
              ))}
            </SkeletonRegion>
          )}
        </section>

        {/* Values */}
        <section className="border-t border-line py-10 md:py-16" aria-label="How we work">
          <Reveal>
            <SectionHead title="How we work" />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((card, i) => (
              <Reveal key={card.title} delay={i * 0.08}>
                <article className="h-full border border-line bg-surface p-5 transition-transform duration-300 hover:-translate-y-1 md:p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-soft text-primary">
                    <Ic n={card.icon} s={20} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Founder */}
        <section className="border-t border-line py-10 md:py-16" aria-labelledby="founder">
          <Reveal>
            <div className="overflow-hidden bg-rail text-rail-ink">
              <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                {/* Photo panel: transparent cutout bottom-anchored on ink,
                    with a subtle route-line motif behind the subject. */}
                <figure className="group relative overflow-hidden bg-rail-soft">
                  <svg
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full opacity-40"
                    viewBox="0 0 400 500"
                    preserveAspectRatio="xMidYMid slice"
                    fill="none"
                  >
                    {Array.from({ length: 9 }, (_, i) => (
                      <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="500" stroke="var(--rail-line)" strokeWidth="1" />
                    ))}
                    {Array.from({ length: 11 }, (_, i) => (
                      <line key={`h${i}`} x1="0" y1={i * 50} x2="400" y2={i * 50} stroke="var(--rail-line)" strokeWidth="1" />
                    ))}
                    <path
                      d="M-10 430 H120 V330 H250 V210 H410"
                      stroke="var(--accent)"
                      strokeWidth="2"
                      strokeDasharray="7 7"
                    />
                    <circle cx="120" cy="430" r="5" fill="var(--accent)" />
                    <circle cx="250" cy="210" r="5" fill="var(--rail-ink)" />
                  </svg>
                  <img
                    src={founderImage}
                    alt="Md Asaduzzaman Minhaz, founder of EcoTrack"
                    width="900"
                    height="1125"
                    loading="lazy"
                    className="relative mx-auto block aspect-[4/5] max-h-[520px] w-full object-contain object-bottom transition-transform duration-700 group-hover:scale-[1.02] md:h-full md:max-h-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-1 bg-accent"
                  />
                </figure>

                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
                  <h2
                    id="founder"
                    className="font-mono text-[11px] font-semibold tracking-[0.18em] text-accent uppercase"
                  >
                    Meet the founder
                  </h2>
                  <p className="mt-3 font-display text-3xl leading-tight font-extrabold sm:text-4xl">
                    Md Asaduzzaman <span className="text-accent">Minhaz</span>
                  </p>
                  <p className="mt-2 font-mono text-xs tracking-[0.12em] text-rail-muted uppercase">
                    Founder &amp; Developer · Dhaka, Bangladesh
                  </p>

                  <blockquote className="mt-6 border-l-2 border-accent pl-4 font-display text-xl leading-snug font-bold sm:text-2xl">
                    “I built EcoTrack so recycling in Bangladesh starts at the doorstep — not at
                    the landfill.”
                  </blockquote>

                  <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-rail-muted md:text-base">
                    <p>
                      Assalamu alaikum, I am Minhaz — a full-stack developer from Dhaka. EcoTrack
                      began with a simple observation: households around me were already sorting
                      plastic, paper and bottles, but the sorted waste had nowhere dependable to
                      go. The people who collect recyclables, meanwhile, worked hard without a
                      system that treated their work fairly.
                    </p>
                    <p>
                      So I built the system: households schedule a pickup from their phone, a
                      verified recycler collects and weighs the waste at the door, and points are
                      credited for every kilogram at a published rate. EcoTrack is still growing,
                      area by area — together we can make recycling a normal part of life across
                      Bangladesh.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href="https://github.com/mdasaduzzamanminhaz3"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 border border-rail-line px-4 py-2.5 text-sm font-semibold text-rail-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      <Ic n="github" s={16} /> GitHub
                    </a>
                    <span className="inline-flex min-h-11 items-center border border-rail-line px-4 py-2.5 font-mono text-[11px] tracking-[0.12em] text-rail-muted uppercase">
                      Building EcoTrack, area by area
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* CTA */}
        <section className="pb-12 md:pb-16" aria-label="Get started">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-5 bg-primary p-6 text-white sm:flex-row sm:items-center md:p-8">
              <div>
                <h2 className="text-2xl font-extrabold sm:text-3xl">Your next bag is worth points.</h2>
                <p className="mt-1.5 text-sm text-white/85">
                  Book a pickup in under two minutes — or join as a recycler and work a route in
                  your area.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate(pickupTarget)}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-rail px-6 py-3 text-sm font-semibold text-rail-ink transition hover:bg-ink active:scale-[0.98]"
                >
                  Schedule a pickup <Ic n="arrow" s={16} c="#ece8dc" />
                </button>
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-[0.98]"
                >
                  Join as recycler
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />

      {/* Mobile app shell: same bottom tabs + More sheet as landing.
          About lives in the sheet, so "More" is the active tab. */}
      <TabBar
        layoutId="about-tab-active"
        activeKey={sheetOpen ? "more" : "more"}
        onSelect={onTab}
        tabs={[
          { k: "home", ic: "grid", l: "Home" },
          { k: "collect", ic: "recycle", l: "Collect" },
          { k: "pickup", ic: "plus", l: "Pickup", center: true },
          { k: "board", ic: "trophy", l: "Board" },
          { k: "more", ic: "menu", l: "More" },
        ]}
      />
      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} label="More">
        <div className="px-4 pt-2 pb-6">
          {user ? (
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-primary font-display text-[13px] font-extrabold text-on-primary"
                aria-hidden="true"
              >
                {initialsOf(user)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-[15px] font-bold text-ink">
                  {displayNameOf(user)}
                </span>
                <span className="block truncate text-[13px] text-muted">{user?.email}</span>
              </span>
            </div>
          ) : (
            <p className="border-b border-line pb-4 font-display text-lg font-extrabold text-ink">
              Eco<span className="text-accent">Track</span>
              <span className="mt-0.5 block font-sans text-[13px] font-medium text-muted">
                Waste pickup across Bangladesh
              </span>
            </p>
          )}
          <ul className="divide-y divide-line">
            {sheetLinks.map(([to, icon, label]) => (
              <li key={to}>
                <Link
                  to={to}
                  aria-current={to === "/about" ? "page" : undefined}
                  onClick={() => setSheetOpen(false)}
                  className={`flex min-h-14 w-full items-center gap-3 text-left text-base font-semibold transition-colors active:bg-soft ${
                    to === "/about" ? "text-accent" : "text-ink"
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-soft text-primary">
                    <Ic n={icon} s={18} />
                  </span>
                  {label}
                  <span className="ml-auto text-muted">
                    <Ic n="arrow" s={15} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2.5">
            {user ? (
              <>
                <Link to="/dashboard" className="btn-primary w-full" onClick={() => setSheetOpen(false)}>
                  Dashboard <Ic n="arrow" s={15} />
                </Link>
                <button type="button" className="btn-ghost w-full" onClick={handleLogout}>
                  <Ic n="logout" s={15} /> Log out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-accent w-full"
                  onClick={() => {
                    setSheetOpen(false);
                    navigate(pickupTarget);
                  }}
                >
                  Schedule a pickup
                </button>
                <Link to="/login" className="btn-outline w-full" onClick={() => setSheetOpen(false)}>
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

export default About;
