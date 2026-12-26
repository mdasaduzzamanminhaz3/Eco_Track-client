import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Landing } from "../pages/Landing";
import ProtectedRoute from "./ProtectedRoute";
import { Logo } from "../components/ui/Logo";
import { PageSkeleton } from "../components/ui/Skeleton";

// Route-level code splitting: auth + dashboard (incl. Leaflet) load on demand.
const Login = lazy(() => import("../pages/Login").then((m) => ({ default: m.Login })));
const Register = lazy(() => import("../pages/Register").then((m) => ({ default: m.Register })));
const ForgotPassword = lazy(() =>
  import("../pages/ForgotPassword").then((m) => ({ default: m.ForgotPassword })),
);
const ResetPasswordConfirm = lazy(() =>
  import("../pages/ResetPasswordConfirm").then((m) => ({ default: m.ResetPasswordConfirm })),
);
const ActivationPage = lazy(() => import("../pages/ActivationPage"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const NotFound = lazy(() => import("../pages/NotFound"));

function PageFallback() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="flex h-[68px] items-center border-b border-line px-4 sm:px-6">
        <Logo />
      </header>
      <PageSkeleton label="Loading page" />
    </div>
  );
}

/* Route changes start at the top; hash links scroll to their section.
   Without this, navigating from the footer kept the old scroll position. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ScrollManager />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/activate/:uid/:token" element={<ActivationPage />} />
        <Route path="/password-reset-confirm/:uid/:token" element={<ResetPasswordConfirm />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected routes — deep links open the dashboard on the right page */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Dashboard initialPage="profile" />} />
          <Route path="/pickups" element={<Dashboard initialPage="pickup" />} />
          <Route path="/leaderboard" element={<Dashboard initialPage="leaderboard" />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
