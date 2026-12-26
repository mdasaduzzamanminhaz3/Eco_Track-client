import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { Landing } from "../pages/Landing";
import ProtectedRoute from "./ProtectedRoute";
import { Logo } from "../components/ui/Logo";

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
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4">
      <Logo />
      <span
        className="mt-6 h-10 w-10 animate-spin rounded-full border-[3px] border-accent-soft border-t-primary"
        aria-hidden="true"
      />
      <p className="mt-4 text-sm font-medium text-muted" role="status">
        Loading…
      </p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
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
