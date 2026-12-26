import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import authApiClient from "../services/auth-api-client";
import { AuthLayout } from "../components/ui/AuthLayout";
import { Ic } from "../components/ui/Icons";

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
          <>
            <span
              className="h-11 w-11 animate-spin rounded-full border-[3px] border-accent-soft border-t-primary"
              aria-hidden="true"
            />
            <p className="mt-4 text-sm font-medium text-muted" role="status">
              Activating your account…
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-primary dark:text-accent">
              <Ic n="check" s={26} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">Congratulations!</h2>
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
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft text-danger">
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
