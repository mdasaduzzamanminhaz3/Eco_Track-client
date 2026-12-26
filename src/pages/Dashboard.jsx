import { Suspense, lazy, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import { Ic } from "../components/ui/Icons";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { BottomBar, Sidebar } from "./dashboard/Sidebar";
import { initialsOf } from "../components/ui/user-utils";
import { AppSkeleton, SkeletonRows } from "../components/ui/Skeleton";
import authApiClient from "../services/auth-api-client";
import { useChatContext } from "../hooks/useChatContext";
import { asList } from "../services/api-utils";

// Dashboard subpages load on demand: Leaflet (Hubs map) and the charts
// (Overview / History) stay out of the shell bundle until visited.
const Overview = lazy(() =>
  import("./dashboard/Overview").then((m) => ({ default: m.Overview })),
);
const Pickup = lazy(() =>
  import("./dashboard/Pickup").then((m) => ({ default: m.Pickup })),
);
const MapView = lazy(() =>
  import("./dashboard/MapView").then((m) => ({ default: m.MapView })),
);
const Leaderboard = lazy(() =>
  import("./dashboard/Leaderboard").then((m) => ({ default: m.Leaderboard })),
);
const Chat = lazy(() => import("./dashboard/Chat").then((m) => ({ default: m.Chat })));
const Notifs = lazy(() =>
  import("./dashboard/Notifs").then((m) => ({ default: m.Notifs })),
);
const Profile = lazy(() =>
  import("./dashboard/Profile").then((m) => ({ default: m.Profile })),
);
const RecyclerHistory = lazy(() =>
  import("./dashboard/RecyclerHistory").then((m) => ({ default: m.RecyclerHistory })),
);
const RecyclerOverview = lazy(() => import("./dashboard/RecyclerOverview"));

const PAGE_TITLES = {
  overview: "Overview",
  pickup: "New pickup",
  map: "Hubs",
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
  const [searchParams, setSearchParams] = useSearchParams();
  // The active page lives in the URL (?page=chat) so the back button,
  // refresh and shared links land on the right page instead of overview.
  const page = searchParams.get("page") || initialPage;
  const setPage = (key) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("page", key);
        return next;
      },
      { preventScrollReset: true },
    );
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { totalUnread: chatUnread } = useChatContext();

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    authApiClient
      .get("notifications/")
      .then((res) => {
        if (active) setUnreadCount(asList(res.data).filter((n) => !n.is_read).length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, page]);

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
    return <AppSkeleton label="Loading your dashboard" />;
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
    <div className="min-h-screen overflow-x-clip bg-canvas text-ink">
      <Sidebar
        chatUnread={chatUnread}
        page={effectivePage}
        setPage={setPage}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="min-w-0 lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2.5 border-b border-line bg-canvas px-4 sm:px-6 lg:h-[68px] lg:gap-3">
          <button
            type="button"
            className="icon-btn hidden md:inline-flex lg:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Ic n="menu" s={18} />
          </button>
          <span className="lg:hidden">
            <Logo compact />
          </span>
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="hidden font-mono text-[11px] tracking-[0.12em] text-muted uppercase sm:block">
              EcoTrack /
            </span>
            <span className="truncate font-display text-[17px] font-extrabold text-ink">
              {PAGE_TITLES[effectivePage] || "Dashboard"}
            </span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              className="icon-btn relative"
              aria-label={
                unreadCount
                  ? `Notifications, ${unreadCount} unread`
                  : "Notifications"
              }
              onClick={() => setPage("notifications")}
            >
              <Ic n="bell" s={18} />
              {unreadCount > 0 && (
                <span className="num absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-accent px-1 text-[11px] font-semibold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setPage("profile")}
              aria-label="Your profile"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md bg-primary font-display text-[13px] font-extrabold text-on-primary transition-transform hover:-translate-y-px"
            >
              {initialsOf(user)}
            </button>
          </div>
        </header>

        <main
          className={`min-w-0 ${
            effectivePage === "chat"
              ? "pb-0"
              : "pb-[calc(84px+env(safe-area-inset-bottom))] lg:pb-0"
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={effectivePage}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Suspense
                fallback={
                  <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
                    <SkeletonRows rows={5} label="Loading page" />
                  </div>
                }
              >
              {!isRecycler && effectivePage === "overview" && (
                <Overview setPage={setPage} />
              )}
              {!isRecycler && effectivePage === "pickup" && <Pickup setPage={setPage} />}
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
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <BottomBar
        page={effectivePage}
        setPage={setPage}
        user={user}
        unreadCount={unreadCount}
        chatUnread={chatUnread}
        onMore={() => setMobileOpen(true)}
      />
    </div>
  );
}
