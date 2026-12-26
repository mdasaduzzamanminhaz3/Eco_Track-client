import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import authApiClient from "../services/auth-api-client";
import { AuthLayout } from "../components/ui/AuthLayout";
import { Ic } from "../components/ui/Icons";
import { SkeletonBlock, SkeletonRegion } from "../components/ui/Skeleton";

export function ActivationPage() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading"); // loading | success | error

  useEffect(() => {
    let timer;
    const activateAccount = async () => {
      try {
        await authApiClient.post("/auth/users/activation/", { uid, token });
        setStatus("success");
        timer = setTimeout(() => navigate("/login"), 3000);
      } catch {
        setStatus("error");
      }
    };
    activateAccount();
    return () => clearTimeout(timer);
  }, [uid, token, navigate]);

  return (
    <AuthLayout
      title="Account activation"
      subtitle={
        status === "loading"
          ? "Please wait a moment while we verify your account."
          : status === "success"
            ? "Your account is ready to use."
            : "We could not activate your account."
      }
    >
      <div className="flex flex-col items-center py-2 text-center">
        {status === "loading" && (
          <SkeletonRegion label="Activating your account" className="flex w-full flex-col items-center">
            <SkeletonBlock className="h-14 w-14" />
            <SkeletonBlock className="mt-4 h-5 w-40" />
            <SkeletonBlock className="mt-2 h-4 w-64 max-w-full" />
          </SkeletonRegion>
        )}

        {status === "success" && (
          <>
            <span className="flex h-14 w-14 items-center justify-center rounded-md border border-line bg-soft text-primary">
              <Ic n="check" s={26} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">Account activated</h2>
            <p className="mt-1.5 text-sm text-muted">
              Your account has been successfully activated. Redirecting you to sign in…
            </p>
            <Link to="/login" className="btn-primary mt-5">
              Go to sign in
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <span className="flex h-14 w-14 items-center justify-center rounded-md border border-line bg-danger-soft text-danger">
              <Ic n="x" s={26} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">Activation failed</h2>
            <p className="mt-1.5 text-sm text-muted">
              The link might be expired or invalid. Please try registering again.
            </p>
            <Link to="/register" className="btn-primary mt-5">
              Go to registration
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}

export default ActivationPage;
