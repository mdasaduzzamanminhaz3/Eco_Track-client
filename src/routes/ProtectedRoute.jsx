import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import { AppSkeleton } from "../components/ui/Skeleton";

export default function ProtectedRoute() {
  const { authTokens, loading } = useAuthContext();
  const location = useLocation();

  if (loading) {
    return <AppSkeleton label="Checking your sign-in" />;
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
