import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import { useTheme } from "../hooks/useTheme";
import { Ic } from "../components/ui/Icons";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { Overview } from "./dashboard/Overview";
import { Pickup } from "./dashboard/Pickup";
import { MapView } from "./dashboard/MapView";
import { Leaderboard } from "./dashboard/Leaderboard";
import { Chat } from "./dashboard/Chat";
import { Notifs } from "./dashboard/Notifs";
import { Sidebar } from "./dashboard/Sidebar";
import { Profile } from "./dashboard/Profile";
import { RecyclerHistory } from "./dashboard/RecyclerHistory";
import RecyclerOverview from "./dashboard/RecyclerOverview";

const PAGE_TITLES = {
  overview: "Overview",
  pickup: "New pickup",
  map: "Map",
  leaderboard: "Leaderboard",
  chat: "Chat",
  notifications: "Notifications",
  profile: "Profile",
  "recycler-overview": "Collection jobs",
  "recycler-history": "History",
};

const USER_ONLY_PAGES = ["overview", "pickup", "map", "leaderboard"];
const RECYCLER_ONLY_PAGES = ["recycler-overview", "recycler-history"];

export default function Dashboard({ initialPage = null }) {
  const { user, logoutUser, loading } = useAuthContext();
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [page, setPage] = useState(initialPage);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRecycler = user?.role?.toLowerCase() === "recycler";

  // Pick the role's home page once the user profile has loaded,
  // unless a deep link (e.g. /profile) asked for a specific page.
  useEffect(() => {
    if (user && !page) {
      setPage(isRecycler ? "recycler-overview" : "overview");
    }
  }, [user, page, isRecycler]);

  // Keep the active page valid for the role (deep links included).
  const effectivePage =
    !page ||
    (isRecycler && USER_ONLY_PAGES.includes(page)) ||
    (!isRecycler && RECYCLER_ONLY_PAGES.includes(page))
      ? isRecycler
        ? "recycler-overview"
        : "overview"
      : page;

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4">
        <Logo />
        <span
          className="mt-6 h-10 w-10 animate-spin rounded-full border-[3px] border-accent-soft border-t-primary"
          aria-hidden="true"
        />
        <p className="mt-4 text-sm font-medium text-muted" role="status">
          Loading EcoTrack…
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Compatibility shim while inner pages migrate to Tailwind classes.
  const theme = {
    bg: dark ? "#0a1710" : "#f7fbf8",
    sidebar: dark ? "#0f2016" : "#ffffff",
    sidebarBorder: dark ? "#21392a" : "#dce9df",
    card: dark ? "#0f2016" : "#ffffff",
    border: dark ? "#21392a" : "#dce9df",
    txt: dark ? "#ecf7ef" : "#0c1f14",
    muted: dark ? "#a3bdae" : "#4f6b5b",
    hover: dark ? "#16291d" : "#eef6f0",
    active: dark ? "#123526" : "#d9f5e7",
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Sidebar
        page={effectivePage}
        setPage={setPage}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            className="icon-btn lg:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Ic n="menu" s={18} />
          </button>
          <span className="lg:hidden">
            <Logo compact />
          </span>
          <h1 className="text-[15px] font-bold tracking-tight sm:text-base">
            {PAGE_TITLES[effectivePage] || "Dashboard"}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={effectivePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {!isRecycler && effectivePage === "overview" && (
                <Overview theme={theme} dark={dark} setPage={setPage} />
              )}
              {!isRecycler && effectivePage === "pickup" && <Pickup theme={theme} dark={dark} />}
              {!isRecycler && effectivePage === "map" && <MapView theme={theme} dark={dark} />}
              {!isRecycler && effectivePage === "leaderboard" && (
                <Leaderboard theme={theme} dark={dark} user={user} />
              )}
              {isRecycler && effectivePage === "recycler-overview" && (
                <RecyclerOverview theme={theme} dark={dark} />
              )}
              {isRecycler && effectivePage === "recycler-history" && (
                <RecyclerHistory theme={theme} dark={dark} />
              )}
              {effectivePage === "chat" && <Chat theme={theme} dark={dark} />}
              {effectivePage === "notifications" && <Notifs theme={theme} />}
              {effectivePage === "profile" && <Profile theme={theme} dark={dark} user={user} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
