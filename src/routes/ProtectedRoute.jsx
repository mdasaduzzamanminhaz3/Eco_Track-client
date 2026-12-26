import { Navigate, Outlet } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import { Logo } from "../components/ui/Logo";

export default function ProtectedRoute() {
  const { authTokens, loading } = useAuthContext();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4">
        <Logo />
        <span
          className="mt-6 h-10 w-10 animate-spin rounded-full border-[3px] border-accent-soft border-t-primary"
          aria-hidden="true"
        />
        <p className="mt-4 text-sm font-medium text-muted" role="status">
          Checking authentication…
        </p>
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

  return hasAccess ? <Outlet /> : <Navigate to="/login" replace />;
}
