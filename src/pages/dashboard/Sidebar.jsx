import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ic } from "../../components/ui/Icons";
import { Logo } from "../../components/ui/Logo";
import { useTheme } from "../../hooks/useTheme";
import { displayNameOf, initialsOf } from "../../components/ui/user-utils";

/* Dark ink rail in both themes — the dispatch-board side of the product.
   Sections labelled in mono, orange bar marks the active page.
   Mobile gets a bottom tab bar for primary pages plus this drawer. */

const USER_SECTIONS = [
  {
    label: "Main",
    items: [
      { k: "overview", ic: "grid", l: "Overview" },
      { k: "pickup", ic: "plus", l: "New pickup" },
      { k: "map", ic: "map", l: "Hub map" },
      { k: "leaderboard", ic: "trophy", l: "Leaderboard" },
    ],
  },
  {
    label: "Account",
    items: [
      { k: "chat", ic: "chat", l: "Chat" },
      { k: "notifications", ic: "bell", l: "Notifications" },
      { k: "profile", ic: "user", l: "Profile" },
    ],
  },
];

const RECYCLER_SECTIONS = [
  {
    label: "Work",
    items: [
      { k: "recycler-overview", ic: "grid", l: "Collection jobs" },
      { k: "recycler-history", ic: "clock", l: "History" },
    ],
  },
  {
    label: "Account",
    items: [
      { k: "chat", ic: "chat", l: "Chat" },
      { k: "notifications", ic: "bell", l: "Notifications" },
      { k: "profile", ic: "user", l: "Profile" },
    ],
  },
];

function RailContent({ page, setPage, user, onLogout, onNavigate }) {
  const { dark, toggleTheme } = useTheme();
  const sections = user?.role?.toLowerCase() === "recycler" ? RECYCLER_SECTIONS : USER_SECTIONS;
  const go = (key) => {
    setPage(key);
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col bg-rail text-rail-ink">
      <div className="flex h-[68px] items-center border-b border-rail-line px-5">
        <Logo
          tone="paper"
          to="/dashboard"
          onClick={() =>
            go(user?.role?.toLowerCase() === "recycler" ? "recycler-overview" : "overview")
          }
        />
      </div>

      <nav className="flex-1 overflow-y-auto py-4" aria-label="Dashboard">
        {sections.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="px-5 pb-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-rail-muted uppercase">
              {section.label}
            </p>
            <ul>
              {section.items.map((item) => {
                const active = page === item.k;
                return (
                  <li key={item.k}>
                    <button
                      type="button"
                      onClick={() => go(item.k)}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex min-h-11 w-full cursor-pointer items-center gap-3 px-5 py-2.5 text-sm transition-colors ${
                        active
                          ? "bg-rail-soft font-semibold text-rail-ink"
                          : "font-medium text-rail-muted hover:bg-rail-soft/60 hover:text-rail-ink"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="rail-active"
                          className="absolute inset-y-0 left-0 w-[3px] bg-accent"
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 500, damping: 40 }}
                        />
                      )}
                      <Ic n={item.ic} s={17} />
                      {item.l}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-rail-line p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent font-display text-[13px] font-extrabold text-white">
            {initialsOf(user)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold">{displayNameOf(user)}</span>
            <span className="block font-mono text-[10px] tracking-[0.12em] text-rail-muted uppercase">
              {user?.role || "User"}
              {user?.role?.toLowerCase() === "recycler" &&
                (user?.is_verified_recycler ? " · verified" : " · approval pending")}
            </span>
          </span>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out"
            title="Log out"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-rail-muted transition-colors hover:bg-rail-soft hover:text-rail-ink"
          >
            <Ic n="logout" s={16} />
          </button>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-pressed={dark}
          className="mt-3 flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md border border-rail-line px-3.5 py-2.5 text-sm font-medium text-rail-muted transition-colors hover:text-rail-ink"
        >
          <Ic n={dark ? "sun" : "moon"} s={16} />
          {dark ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ page, setPage, user, onLogout, mobileOpen, onCloseMobile }) {
  // Drawer: Escape closes, page behind it does not scroll.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && onCloseMobile();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        <RailContent page={page} setPage={setPage} user={user} onLogout={onLogout} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-64 shadow-xl lg:hidden"
              aria-label="Dashboard menu"
            >
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="absolute top-3 right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-rail-line text-rail-muted hover:text-rail-ink"
              >
                <Ic n="x" s={17} />
              </button>
              <RailContent
                page={page}
                setPage={setPage}
                user={user}
                onLogout={onLogout}
                onNavigate={onCloseMobile}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* Mobile bottom tab bar: primary pages, thumb reach. */
export function BottomBar({ page, setPage, user, unreadCount = 0 }) {
  const isRecycler = user?.role?.toLowerCase() === "recycler";
  const tabs = isRecycler
    ? [
        { k: "recycler-overview", ic: "grid", l: "Jobs" },
        { k: "recycler-history", ic: "clock", l: "History" },
        { k: "chat", ic: "chat", l: "Chat" },
        { k: "notifications", ic: "bell", l: "Alerts" },
        { k: "profile", ic: "user", l: "Profile" },
      ]
    : [
        { k: "overview", ic: "grid", l: "Home" },
        { k: "pickup", ic: "plus", l: "Pickup" },
        { k: "map", ic: "map", l: "Map" },
        { k: "leaderboard", ic: "trophy", l: "Board" },
        { k: "chat", ic: "chat", l: "Chat" },
        { k: "profile", ic: "user", l: "Profile" },
      ];
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-rail-line bg-rail pb-[env(safe-area-inset-bottom)] text-rail-ink lg:hidden"
      aria-label="Primary"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
        {tabs.map((tab) => {
          const active = page === tab.k;
          return (
            <li key={tab.k}>
              <button
                type="button"
                onClick={() => setPage(tab.k)}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-[60px] w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  active ? "text-rail-ink" : "text-rail-muted"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="bottombar-active"
                    className="absolute inset-x-4 top-0 h-[3px] bg-accent"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative">
                  <Ic n={tab.ic} s={20} />
                  {tab.k === "notifications" && unreadCount > 0 && (
                    <span className="num absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-accent px-0.5 text-[10px] font-semibold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </span>
                {tab.l}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
