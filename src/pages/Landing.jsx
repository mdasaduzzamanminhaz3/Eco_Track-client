import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Ic } from "../components/ui/Icons";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { CategoryIcon, HeroBackdrop, RouteDiagram } from "../components/ui/Visuals";
import { SkeletonBlock, SkeletonRegion, SkeletonStats } from "../components/ui/Skeleton";
import { useAuthContext } from "../hooks/useAuthContext";
import { useChatContext } from "../hooks/useChatContext";
import apiClient from "../services/api-client";
import { asList, dedupeCategories } from "../services/api-utils";
import { Footer } from "./Landing/Footer";
import { displayNameOf, initialsOf } from "../components/ui/user-utils";
import { CountUp, Reveal } from "../components/ui/Reveal";
import { BottomSheet, TabBar } from "../components/ui/MobileNav";

const NAV_LINKS = [
  { label: "How it works", href: "#how" },
  { label: "What we collect", href: "#collect" },
  { label: "Leaderboard", href: "#leaderboard" },
  { label: "For recyclers", href: "#recyclers" },
  { label: "About us", to: "/about" },
];

function useLandingData() {
  const [data, setData] = useState({ stats: null, categories: null, leaders: null });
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
    load("leaders", "/rewards/leaderboard/", asList);
    return () => {
      active = false;
    };
  }, []);
  return { data, failed };
}

/* Clean section heading — title stands alone, no numbered eyebrow. */
function SectionHead({ title, note }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-8">
      <h2 className="text-[26px] font-extrabold text-ink sm:text-4xl">{title}</h2>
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

/* Logged-in navbar profile menu: avatar button opens a dropdown with the
   user's name + email on top, then Dashboard / About us / Log out.
   Closes on outside click, Escape and route change. */
function ProfileMenu({ user, onLogout }) {
  const { totalUnread: chatUnread } = useChatContext();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemClass =
    "flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-soft";

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Your account menu"
        className="relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-line bg-surface py-1 pr-2.5 pl-1 transition-colors hover:border-ink/40"
      >
        {chatUnread > 0 && (
          <span className="num absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-accent px-1 text-[11px] font-semibold text-white">
            {chatUnread > 9 ? "9+" : chatUnread}
          </span>
        )}
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-primary font-display text-[12px] font-extrabold text-on-primary"
          aria-hidden="true"
        >
          {initialsOf(user)}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-semibold text-ink xl:block">
          {displayNameOf(user)}
        </span>
        <span
          aria-hidden="true"
          className={`text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <Ic n="chevron-down" s={15} />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Account"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute top-[calc(100%+8px)] right-0 z-50 w-64 origin-top-right border border-line bg-surface shadow-[0_18px_40px_-16px_rgba(28,36,32,0.35)]"
          >
            <div className="border-b border-line px-4 py-3.5">
              <p className="truncate font-display text-[15px] font-bold text-ink">
                {displayNameOf(user)}
              </p>
              <p className="mt-0.5 truncate text-[13px] text-muted">{user?.email}</p>
            </div>
            <div className="py-1.5">
              <Link to="/dashboard" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                <Ic n="grid" s={16} /> Dashboard
              </Link>
              <Link to="/dashboard?page=chat" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                <Ic n="chat" s={16} /> Messages
                {chatUnread > 0 && (
                  <span className="num ml-auto flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-accent px-1 text-[11px] font-semibold text-white">
                    {chatUnread > 9 ? "9+" : chatUnread}
                  </span>
                )}
              </Link>
              <Link to="/about" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                <Ic n="leaf" s={16} /> About us
              </Link>
            </div>
            <div className="border-t border-line py-1.5">
              <button
                type="button"
                role="menuitem"
                className={`${itemClass} hover:text-danger`}
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                <Ic n="logout" s={16} /> Log out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const STEPS = [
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
];

/* How it works: the arrow literally travels out of one step into the
   next — step 1 appears, an arrow draws itself (with a moving dot and
   arrowhead) into step 2, then step 2 sends its arrow into step 3, and
   so on. Plays when scrolled into view, replays gently while visible,
   static for reduced-motion users. */
function HowItWorks() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return undefined;
    const id = setInterval(() => setCycle((c) => c + 1), 6500);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const GAP = 0.95; // seconds between one step arriving and the next
  const t = (delay, duration) =>
    reduce ? { delay: 0, duration: 0 } : { delay, duration, ease: "easeOut" };

  const cardVariants = {
    hidden: { opacity: 0, y: 18 },
    show: (i) => ({ opacity: 1, y: 0, transition: t(i * GAP, 0.45) }),
  };
  const barVariants = {
    hidden: { scaleX: 0 },
    show: (i) => ({ scaleX: 1, transition: t(i * GAP + 0.1, 0.5) }),
  };
  const lineVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    show: (i) => ({
      pathLength: 1,
      opacity: 1,
      transition: t(i * GAP + 0.5, 0.55),
    }),
  };
  const dotVariants = {
    hidden: { x: 0, y: 0, opacity: 0 },
    show: (i) => ({
      x: 52,
      opacity: [0, 1, 1, 0],
      transition: t(i * GAP + 0.5, 0.55),
    }),
  };
  const dotDownVariants = {
    hidden: { y: 0, opacity: 0 },
    show: (i) => ({
      y: 26,
      opacity: [0, 1, 1, 0],
      transition: t(i * GAP + 0.5, 0.55),
    }),
  };
  const headVariants = {
    hidden: { opacity: 0, x: -8, y: 0 },
    show: (i) => ({ opacity: 1, x: 0, transition: t(i * GAP + 1.0, 0.25) }),
  };
  const headDownVariants = {
    hidden: { opacity: 0, y: -8 },
    show: (i) => ({ opacity: 1, y: 0, transition: t(i * GAP + 1.0, 0.25) }),
  };

  return (
    <ol
      ref={ref}
      key={cycle}
      className="grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:gap-0"
    >
      {STEPS.map((step, i) => (
        <Fragment key={step.title}>
          <motion.li
            custom={i}
            variants={cardVariants}
            initial="hidden"
            animate={inView || reduce ? "show" : "hidden"}
            className="relative overflow-hidden border border-line bg-surface p-6 transition-colors hover:border-ink/35"
          >
            <motion.span
              aria-hidden="true"
              custom={i}
              variants={barVariants}
              className="absolute inset-x-0 top-0 h-[3px] origin-left bg-accent"
            />
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center border border-line bg-canvas text-primary">
                <Ic n={step.icon} s={22} />
              </span>
              <span className="num text-sm font-semibold text-accent">Step {i + 1}</span>
            </div>
            <h3 className="mt-5 text-xl font-bold text-ink">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
          </motion.li>
          {i < 3 && (
            <li aria-hidden="true" className="flex items-center justify-center">
              {/* desktop: arrow travels right, out of this step into the next */}
              <svg viewBox="0 0 72 24" className="hidden h-6 w-[72px] lg:block" fill="none">
                <path
                  d="M4 12 H58"
                  stroke="var(--line)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="1 6"
                />
                <motion.path
                  custom={i}
                  variants={lineVariants}
                  initial="hidden"
                  animate={inView || reduce ? "show" : "hidden"}
                  d="M4 12 H58"
                  stroke="#e4572e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <motion.circle
                  custom={i}
                  variants={dotVariants}
                  initial="hidden"
                  animate={inView || reduce ? "show" : "hidden"}
                  cx="4"
                  cy="12"
                  r="4"
                  fill="#e4572e"
                />
                <motion.path
                  custom={i}
                  variants={headVariants}
                  initial="hidden"
                  animate={inView || reduce ? "show" : "hidden"}
                  d="M54 5 L64 12 L54 19"
                  stroke="#e4572e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
              {/* mobile: arrow travels down into the next step */}
              <svg viewBox="0 0 24 44" className="h-11 w-6 lg:hidden" fill="none">
                <path
                  d="M12 3 V34"
                  stroke="var(--line)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="1 6"
                />
                <motion.path
                  custom={i}
                  variants={lineVariants}
                  initial="hidden"
                  animate={inView || reduce ? "show" : "hidden"}
                  d="M12 3 V34"
                  stroke="#e4572e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <motion.circle
                  custom={i}
                  variants={dotDownVariants}
                  initial="hidden"
                  animate={inView || reduce ? "show" : "hidden"}
                  cx="12"
                  cy="4"
                  r="4"
                  fill="#e4572e"
                />
                <motion.path
                  custom={i}
                  variants={headDownVariants}
                  initial="hidden"
                  animate={inView || reduce ? "show" : "hidden"}
                  d="M5 30 L12 40 L19 30"
                  stroke="#e4572e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </li>
          )}
        </Fragment>
      ))}
    </ol>
  );
}

const CATEGORY_EXAMPLES = {
  plastic: "Bottles, containers, polythene bags",
  paper: "Newspaper, cardboard, office paper",
  glass: "Bottles and jars, unbroken",
  metal: "Cans, aluminium, scrap metal",
  organic: "Kitchen and garden waste",
  "e-waste": "Old phones, cables, batteries, appliances",
};

function categoryExample(name = "") {
  const key = name.toLowerCase().replace(/\s+/g, "-");
  return (
    CATEGORY_EXAMPLES[key] ||
    CATEGORY_EXAMPLES[Object.keys(CATEGORY_EXAMPLES).find((k) => key.includes(k))] ||
    "Sorted and bagged separately"
  );
}

export function Landing() {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuthContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav link for the section currently on screen.
  useEffect(() => {
    const sections = NAV_LINKS.filter((l) => l.href).map((l) => document.querySelector(l.href)).filter(Boolean);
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
  const { stats, categories, leaders } = data;
  const pickupTarget = user ? "/pickups" : "/register";

  const handleLogout = () => {
    logoutUser();
    setMenuOpen(false);
    setSheetOpen(false);
    navigate("/", { replace: true });
  };

  /* Mobile bottom tabs: Home / Collect / Pickup (raised centre) /
     Board / More sheet — native-app thumb navigation. */
  const goSection = (hash) => {
    setSheetOpen(false);
    if (!hash) {
      setActiveSection("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setActiveSection(hash);
    document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  };
  const onTab = (key) => {
    if (key === "home") goSection("");
    else if (key === "collect") goSection("#collect");
    else if (key === "board") goSection("#leaderboard");
    else if (key === "pickup") navigate(pickupTarget);
    else if (key === "more") setSheetOpen(true);
  };
  const activeTab = sheetOpen
    ? "more"
    : activeSection === "#collect"
      ? "collect"
      : activeSection === "#leaderboard"
        ? "board"
        : "home";

  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas pb-[calc(64px+env(safe-area-inset-bottom))] text-ink md:pb-0">
      {/* Navbar: one clear bar, profile dropdown when logged in. */}
      <header
        className={`sticky top-0 z-50 border-b bg-canvas transition-shadow duration-300 ${
          scrolled ? "border-line shadow-[0_1px_0_var(--line),0_10px_28px_-18px_rgba(28,36,32,0.35)]" : "border-transparent"
        }`}
      >
        <div
          className={`mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 transition-[height] duration-300 sm:px-6 md:gap-4 lg:gap-8 ${
            scrolled ? "md:h-16" : "md:h-[76px]"
          }`}
        >
          <Logo className="shrink-0 [&_span]:text-[19px] md:[&_span]:text-[22px]" />
          <nav className="hidden items-center gap-7 text-[15px] font-medium text-muted lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.href;
              return (
                <Link
                  key={link.label}
                  to={link.to || link.href}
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
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(pickupTarget)}
                  className="btn-accent hidden px-5 md:inline-flex"
                >
                  Schedule pickup
                </button>
                <ProfileMenu user={user} onLogout={handleLogout} />
              </>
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
            <button
              type="button"
              className="icon-btn hidden md:inline-flex lg:hidden"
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
                {user && (
                  <li className="flex items-center gap-3 px-4 py-3.5">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary font-display text-[13px] font-extrabold text-on-primary"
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
                  </li>
                )}
                {NAV_LINKS.map((link, i) => (
                  <motion.li
                    key={link.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.25, ease: "easeOut" }}
                  >
                    <Link
                      to={link.to || link.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-14 items-center gap-3 px-4 text-base font-semibold text-ink transition-colors hover:bg-soft"
                    >
                      {link.label}
                      <span className="ml-auto text-muted">
                        <Ic n="arrow" s={15} />
                      </span>
                    </Link>
                  </motion.li>
                ))}
                <li className="grid gap-2.5 p-4">
                  {user ? (
                    <>
                      <Link to="/dashboard" className="btn-primary w-full" onClick={() => setMenuOpen(false)}>
                        Dashboard <Ic n="arrow" s={15} />
                      </Link>
                      <Link to="/about" className="btn-outline w-full" onClick={() => setMenuOpen(false)}>
                        About us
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

      {/* Hero: full-bleed crafted route-map backdrop behind the copy. */}
      <section className="relative overflow-hidden border-b border-line">
        <HeroBackdrop />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <h1 className="text-[34px] leading-[1.05] font-extrabold text-balance sm:text-6xl">
              Schedule a pickup. We weigh it at your door.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted md:mt-5 md:text-[17px]">
              A verified recycler collects your sorted waste, weighs it in front of you, and
              you earn points for every kilogram. 500 points buys a voucher. No fee for
              households, anywhere in Bangladesh we collect.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
              <button type="button" onClick={() => navigate(pickupTarget)} className="btn-accent flex-1 px-6 sm:flex-none">
                Schedule a pickup <Ic n="arrow" s={16} c="#fff" />
              </button>
              <a href="#collect" className="btn-outline flex-1 px-6 sm:flex-none">
                What we collect
              </a>
            </div>
            <p className="mt-8 border-t border-line pt-4 font-mono text-[11px] leading-relaxed tracking-[0.08em] text-muted uppercase">
              Growing across Bangladesh{"  "}·{"  "}Sat–Thu collection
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
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Stats ledger band */}
        <section aria-label="Service numbers" className="py-6 md:py-10">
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
                  <dd className="num text-3xl font-semibold text-ink">
                    <CountUp value={value} decimals={decimals} suffix={suffix} />
                  </dd>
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

        {/* How it works — arrows travel step to step */}
        <section id="how" className="scroll-mt-20 border-t border-line py-10 md:scroll-mt-24 md:py-14">
          <SectionHead title="How it works" />
          <HowItWorks />
        </section>

        {/* What we collect */}
        <section id="collect" className="scroll-mt-20 border-t border-line py-10 md:scroll-mt-24 md:py-14">
          <SectionHead
            title="What we collect"
            note="Rates are set per category. Points are paid on the actual weight at your door, not the estimate."
          />
          {categories ? (
            categories.length ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {categories.map((cat, i) => (
                  <Reveal key={cat.id} delay={i * 0.06} className="h-full">
                    <article className="flex h-full flex-col rounded-[14px] border border-line bg-surface p-4 transition duration-300 hover:-translate-y-0.5 hover:border-ink/35 hover:shadow-[0_14px_30px_-20px_rgba(28,36,32,0.45)] sm:p-5 lg:rounded-none">
                      <div className="flex items-start justify-between gap-3">
                        <span className="border border-line bg-canvas p-2.5 text-primary">
                          <CategoryIcon name={cat.name} size={26} />
                        </span>
                        <p className="text-right">
                          <span className="num text-xl leading-none font-semibold text-accent sm:text-[26px]">
                            {cat.points_multiplier}
                          </span>
                          <span className="mt-1 block font-mono text-[10px] tracking-[0.1em] text-muted uppercase">
                            pts / kg
                          </span>
                        </p>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-ink sm:mt-4 sm:text-lg">{cat.name}</h3>
                      <p className="mt-1 flex-1 text-[13px] leading-relaxed text-muted sm:text-sm">
                        {categoryExample(cat.name)}
                      </p>
                      <p className="num mt-4 border-t border-line pt-3 text-[13px] text-muted">
                        Saves {cat.carbon_multiplier} kg CO₂ per kg
                      </p>
                    </article>
                  </Reveal>
                ))}
              </div>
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
              className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border border-line bg-surface p-5">
                  <div className="flex items-start justify-between">
                    <SkeletonBlock className="h-12 w-12" />
                    <SkeletonBlock className="h-8 w-14" />
                  </div>
                  <SkeletonBlock className="mt-4 h-5 w-24" />
                  <SkeletonBlock className="mt-2 h-3.5 w-40" />
                  <SkeletonBlock className="mt-5 h-3.5 w-32" />
                </div>
              ))}
            </SkeletonRegion>
          )}
        </section>

        {/* Leaderboard — top 3 only */}
        <section id="leaderboard" className="scroll-mt-20 border-t border-line py-10 md:scroll-mt-24 md:py-14">
          <SectionHead
            title="Leaderboard"
            note="The top three households by points earned from collected pickups."
          />
          {leaders ? (
            leaders.length ? (
              <div className="grid items-end gap-4 sm:grid-cols-3">
                {leaders.slice(0, 3).map((row, i) => {
                  const first = i === 0;
                  return (
                    <Reveal
                      key={row.id}
                      delay={i * 0.1}
                      className={first ? "sm:order-2" : i === 1 ? "sm:order-1" : "sm:order-3"}
                    >
                      <article
                        className={`relative border bg-surface p-5 text-center transition duration-300 hover:-translate-y-0.5 ${
                          first
                            ? "border-accent shadow-[0_18px_36px_-22px_rgba(228,87,46,0.55)] sm:pb-8"
                            : "border-line hover:border-ink/35"
                        }`}
                      >
                        {first && (
                          <span className="absolute inset-x-0 top-0 h-[3px] bg-accent" aria-hidden="true" />
                        )}
                        <p
                          className={`num text-sm font-semibold tracking-[0.12em] uppercase ${
                            first ? "text-accent" : "text-muted"
                          }`}
                        >
                          Rank {row.rank ?? i + 1}
                        </p>
                        {first && (
                          <span className="mt-3 inline-flex text-accent" aria-hidden="true">
                            <Ic n="trophy" s={26} />
                          </span>
                        )}
                        <h3
                          className={`mt-2 truncate font-bold text-ink ${first ? "text-[22px]" : "text-lg"}`}
                          title={row.name}
                        >
                          {row.name}
                        </h3>
                        <p className={`num mt-2 font-semibold text-ink ${first ? "text-3xl" : "text-2xl"}`}>
                          <CountUp value={Number(row.total_points || 0)} suffix=" pts" />
                        </p>
                        <p className="num mt-1.5 text-[13px] text-muted">
                          {Number(row.total_carbon_saved || 0).toFixed(1)} kg CO₂ saved
                        </p>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            ) : (
              <p className="border border-line bg-surface px-4 py-5 text-sm text-muted">
                No points on the board yet. The first collected pickup takes the top spot.
              </p>
            )
          ) : failed.leaders ? (
            <LoadError what="the leaderboard" />
          ) : (
            <SkeletonRegion label="Loading leaderboard" className="grid gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="border border-line bg-surface p-5 text-center">
                  <SkeletonBlock className="mx-auto h-3.5 w-16" />
                  <SkeletonBlock className="mx-auto mt-3 h-5 w-28" />
                  <SkeletonBlock className="mx-auto mt-3 h-7 w-24" />
                  <SkeletonBlock className="mx-auto mt-2 h-3.5 w-20" />
                </div>
              ))}
            </SkeletonRegion>
          )}
          <p className="mt-5 text-sm">
            <Link
              to="/leaderboard"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline underline-offset-4 transition-colors hover:text-accent"
            >
              See full leaderboard <Ic n="arrow" s={14} />
            </Link>
          </p>
        </section>

        {/* For recyclers */}
        <section id="recyclers" className="scroll-mt-20 pb-10 md:scroll-mt-24 md:pb-14">
          <Reveal>
            <div className="grid-pattern bg-rail px-5 py-10 text-rail-ink sm:px-10 sm:py-12 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
              <div>
                <h2 className="text-3xl font-extrabold text-balance sm:text-4xl">
                  Work a collection route in your area
                </h2>
                <p className="mt-4 max-w-md leading-relaxed text-rail-muted">
                  Households near you book pickups in the app. You see the jobs, choose the
                  ones on your route, collect at the door and record the real weight — no
                  door-to-door guessing, no unpaid wandering.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(user ? "/dashboard" : "/register")}
                  className="btn-accent mt-7 px-6"
                >
                  {user ? "Open your dashboard" : "Register as a recycler"}
                  <Ic n="arrow" s={15} c="#fff" />
                </button>
                <p className="mt-3 text-[13px] text-rail-muted">
                  Registration is free. Accounts are approved before the first job.
                </p>
              </div>
              <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:mt-0">
                {[
                  [
                    "location",
                    "Jobs near you",
                    "Pending pickups show category and estimated weight before you accept, so you can plan a route.",
                  ],
                  [
                    "shield",
                    "Verified first",
                    "New recycler accounts are reviewed and approved before they can see customer jobs.",
                  ],
                  [
                    "check",
                    "Address after accept",
                    "Exact address, phone and notes unlock only on jobs you accept — your number stays private.",
                  ],
                  [
                    "chat",
                    "Chat in the app",
                    "Fix a collection time with the customer in EcoTrack chat, without sharing your number.",
                  ],
                ].map(([icon, title, body]) => (
                  <li
                    key={title}
                    className="border border-rail-line bg-rail-soft/50 p-5 transition-colors hover:border-rail-muted/60"
                  >
                    <span className="inline-flex border border-rail-line p-2 text-accent">
                      <Ic n={icon} s={20} />
                    </span>
                    <h3 className="mt-3.5 font-display text-[17px] font-bold">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-rail-muted">{body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t border-line py-10 md:scroll-mt-24 md:py-14">
          <SectionHead title="Questions" />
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
                "EcoTrack is being built for the whole of Bangladesh and coverage is growing area by area. Register with your address to check collection near you — if we have not reached your area yet, coverage follows demand, so registering helps bring it sooner.",
              ],
              [
                "When will the recycler come?",
                "After a recycler accepts your request, you can chat in the app to fix a time. Collection runs Saturday to Thursday.",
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
        <section className="pb-10 md:pb-16">
          <Reveal>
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
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-rail px-6 py-3 text-sm font-semibold text-rail-ink transition hover:bg-ink active:scale-[0.98]"
              >
                Schedule a pickup <Ic n="arrow" s={16} c="#ece8dc" />
              </button>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />

      {/* Mobile app shell: bottom tabs + More bottom sheet */}
      <TabBar
        layoutId="landing-tab-active"
        activeKey={activeTab}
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
            {[
              ["#how", "package", "How it works"],
              ["#collect", "recycle", "What we collect"],
              ["#leaderboard", "trophy", "Leaderboard"],
              ["#recyclers", "location", "For recyclers"],
              ["#faq", "chat", "Questions"],
              ["/about", "leaf", "About us"],
            ].map(([hash, icon, label]) => (
              <li key={hash}>
                <button
                  type="button"
                  onClick={() => (hash.startsWith("/") ? (setSheetOpen(false), navigate(hash)) : goSection(hash))}
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3 text-left text-base font-semibold text-ink transition-colors active:bg-soft"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-soft text-primary">
                    <Ic n={icon} s={18} />
                  </span>
                  {label}
                  <span className="ml-auto text-muted">
                    <Ic n="arrow" s={15} />
                  </span>
                </button>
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
