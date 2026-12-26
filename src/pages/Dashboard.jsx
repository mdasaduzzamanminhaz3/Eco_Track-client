import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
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
  const { user, logoutUser, loading, authTokens } = useAuthContext();
  const navigate = useNavigate();
  const [page, setPage] = useState(initialPage);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRecycler = user?.role?.toLowerCase() === "recycler";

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
    if (authTokens?.access) {
      // Session exists but the profile could not be loaded (e.g. backend
      // unreachable). Offer a retry instead of bouncing to login.
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
          <Logo />
          <p className="mt-6 max-w-sm text-sm text-muted">
            We could not load your account right now. Check your connection and try again.
          </p>
          <button
            type="button"
            className="btn-primary mt-5 px-5 py-2.5"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      );
    }
    return <Navigate to="/login" replace />;
  }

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
                <Overview setPage={setPage} />
              )}
              {!isRecycler && effectivePage === "pickup" && <Pickup />}
              {!isRecycler && effectivePage === "map" && <MapView />}
              {!isRecycler && effectivePage === "leaderboard" && (
                <Leaderboard user={user} />
              )}
              {isRecycler && effectivePage === "recycler-overview" && (
                <RecyclerOverview user={user} />
              )}
              {isRecycler && effectivePage === "recycler-history" && (
                <RecyclerHistory />
              )}
              {effectivePage === "chat" && <Chat />}
              {effectivePage === "notifications" && <Notifs setPage={setPage} />}
              {effectivePage === "profile" && <Profile user={user} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
