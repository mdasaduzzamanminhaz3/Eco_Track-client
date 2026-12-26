import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import { Logo } from "../components/ui/Logo";
import { PageSkeleton } from "../components/ui/Skeleton";

export default function ProtectedRoute() {
  const { authTokens, loading } = useAuthContext();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <header className="flex h-[68px] items-center border-b border-line px-4 sm:px-6">
          <Logo />
        </header>
        <PageSkeleton label="Checking your sign-in" />
      </div>
    );
  }

  let hasAccess = authTokens?.access;
  if (!hasAccess) {
    const localTokens = localStorage.getItem("authTokens");
    if (localTokens) {
      try {
        hasAccess = JSON.parse(localTokens)?.access;
      } catch {
        hasAccess = false;
      }
    }
  }

  return hasAccess ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  );
}
