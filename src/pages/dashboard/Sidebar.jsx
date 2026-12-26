import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ic } from "../../components/ui/Icons";
import { Logo } from "../../components/ui/Logo";
import { useTheme } from "../../hooks/useTheme";
import { displayNameOf, initialsOf } from "../../components/ui/user-utils";
import { TabBar } from "../../components/ui/MobileNav";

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

function RailContent({ page, setPage, user, onLogout, onNavigate, chatUnread = 0 }) {
  const { dark, toggleTheme } = useTheme();
  const sections = user?.role?.toLowerCase() === "recycler" ? RECYCLER_SECTIONS : USER_SECTIONS;
  const go = (key) => {
    setPage(key);
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col bg-rail text-rail-ink">
      <div className="flex h-[68px] items-center border-b border-rail-line px-5">
        {/* Brand logo always goes to the public homepage */}
        <Logo tone="paper" to="/" />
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
                      {item.k === "chat" && chatUnread > 0 && (
                        <span className="num ml-auto flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-accent px-1 text-[11px] font-semibold text-white">
                          {chatUnread > 9 ? "9+" : chatUnread}
                        </span>
                      )}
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

export function Sidebar({ page, setPage, user, onLogout, mobileOpen, onCloseMobile, chatUnread = 0 }) {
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
        <RailContent page={page} setPage={setPage} user={user} onLogout={onLogout} chatUnread={chatUnread} />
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
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-3xl shadow-xl lg:hidden"
              aria-label="Dashboard menu"
            >
              <div className="flex shrink-0 justify-center bg-rail pt-2.5 pb-1" aria-hidden="true">
                <span className="h-1.5 w-11 rounded-full bg-rail-line" />
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="absolute top-4 right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-rail-line text-rail-muted hover:text-rail-ink"
              >
                <Ic n="x" s={17} />
              </button>
              <div className="min-h-0 flex-1 pb-[env(safe-area-inset-bottom)]">
                <RailContent
                  chatUnread={chatUnread}
                  page={page}
                  setPage={setPage}
                  user={user}
                  onLogout={onLogout}
                  onNavigate={onCloseMobile}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* Mobile bottom tab bar: same app shell as the public pages — five
   thumb tabs, raised orange Pickup in the centre for households,
   "More" opens the sheet with every page. Tablet keeps it too
   (dashboard rail only appears at lg). */
export function BottomBar({ page, setPage, user, unreadCount = 0, chatUnread = 0, onMore }) {
  const isRecycler = user?.role?.toLowerCase() === "recycler";
  const tabs = isRecycler
    ? [
        { k: "recycler-overview", ic: "grid", l: "Jobs" },
        { k: "recycler-history", ic: "clock", l: "History" },
        { k: "chat", ic: "chat", l: "Chat", badge: chatUnread },
        { k: "notifications", ic: "bell", l: "Alerts", badge: unreadCount },
        { k: "more", ic: "menu", l: "More" },
      ]
    : [
        { k: "overview", ic: "grid", l: "Home" },
        { k: "leaderboard", ic: "trophy", l: "Board" },
        { k: "pickup", ic: "plus", l: "Pickup", center: true },
        { k: "chat", ic: "chat", l: "Chat", badge: chatUnread },
        { k: "more", ic: "menu", l: "More" },
      ];
  const tabKeys = tabs.map((t) => t.k);
  return (
    <TabBar
      className="lg:hidden"
      layoutId="dashboard-tab-active"
      label="Primary"
      tabs={tabs}
      activeKey={tabKeys.includes(page) ? page : "more"}
      onSelect={(key) => (key === "more" ? onMore?.() : setPage(key))}
    />
  );
}
