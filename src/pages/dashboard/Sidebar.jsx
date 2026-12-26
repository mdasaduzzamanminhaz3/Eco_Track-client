import { AnimatePresence, motion } from "framer-motion";
import { Ic } from "../../components/ui/Icons";
import { Logo } from "../../components/ui/Logo";
import { useTheme } from "../../hooks/useTheme";

const USER_NAV = [
  { k: "overview", ic: "grid", l: "Overview" },
  { k: "pickup", ic: "plus", l: "New pickup" },
  { k: "map", ic: "map", l: "Map" },
  { k: "leaderboard", ic: "trophy", l: "Leaderboard" },
  { k: "chat", ic: "chat", l: "Chat" },
  { k: "notifications", ic: "bell", l: "Notifications" },
  { k: "profile", ic: "user", l: "Profile" },
];

const RECYCLER_NAV = [
  { k: "recycler-overview", ic: "grid", l: "Collection jobs" },
  { k: "recycler-history", ic: "clock", l: "History" },
  { k: "chat", ic: "chat", l: "Chat" },
  { k: "notifications", ic: "bell", l: "Notifications" },
  { k: "profile", ic: "user", l: "Profile" },
];

function SidebarContent({ page, setPage, user, onLogout, onNavigate }) {
  const { dark, toggleTheme } = useTheme();
  const isRecycler = user?.role?.toLowerCase() === "recycler";
  const nav = isRecycler ? RECYCLER_NAV : USER_NAV;

  const fullName = user ? `${user.first_name || ""} ${user.last_name || ""}`.trim() : "";
  const displayName = fullName || user?.email || "User";
  const initials =
    displayName
      .split(" ")
      .map((word) => word[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  const go = (key) => {
    setPage(key);
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-16 items-center border-b border-line px-5">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        {nav.map((item) => {
          const active = page === item.k;
          return (
            <button
              key={item.k}
              type="button"
              onClick={() => go(item.k)}
              aria-current={active ? "page" : undefined}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-accent-soft text-primary dark:text-accent"
                  : "text-muted hover:bg-soft hover:text-ink"
              }`}
            >
              <Ic n={item.ic} s={17} />
              {item.l}
            </button>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-xl bg-soft px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary text-xs font-bold text-white">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">{displayName}</span>
            <span className="block text-xs text-muted capitalize">{user?.role || "User"}</span>
          </span>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out"
            title="Log out"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-danger"
          >
            <Ic n="logout" s={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-pressed={dark}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-soft hover:text-ink"
        >
          <Ic n={dark ? "sun" : "moon"} s={16} />
          {dark ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ page, setPage, user, onLogout, mobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-line lg:block">
        <SidebarContent page={page} setPage={setPage} user={user} onLogout={onLogout} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/45 lg:hidden"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-64 shadow-xl lg:hidden"
              aria-label="Dashboard menu"
            >
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="icon-btn absolute top-3.5 right-3 z-10"
              >
                <Ic n="x" s={17} />
              </button>
              <SidebarContent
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
