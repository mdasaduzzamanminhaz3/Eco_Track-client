import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import authApiClient from "../services/auth-api-client";
import { AuthLayout, PasswordInput, SubmitButton } from "../components/ui/AuthLayout";
import { Ic } from "../components/ui/Icons";

export function ResetPasswordConfirm() {
  const { uid, token } = useParams();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const navigate = useNavigate();

  const handleResetConfirm = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await authApiClient.post("/auth/users/reset_password_confirm/", {
        uid,
        token,
        new_password: password,
      });
      setStatus({
        type: "success",
        message: "Password updated successfully. Redirecting you to sign in…",
      });
      setTimeout(() => navigate("/login"), 2000);
    } catch {
      setStatus({
        type: "error",
        message: "Reset failed. The link might be expired or invalid.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Set new password"
      subtitle="Enter your new password below."
      footer={
        <Link to="/login" className="font-semibold text-primary hover:underline dark:text-accent">
          Back to sign in
        </Link>
      }
    >
      {status && (
        <div
          role={status.type === "error" ? "alert" : "status"}
          className={
            status.type === "error"
              ? "alert-error mb-5"
              : "mb-5 flex items-start gap-2 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm font-medium text-primary dark:text-accent"
          }
        >
          {status.type === "success" && <Ic n="check" s={16} />}
          {status.message}
        </div>
      )}

      <form onSubmit={handleResetConfirm} className="space-y-4">
        <div>
          <label htmlFor="reset-password" className="label">
            New password
          </label>
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter new password"
          />
        </div>
        <SubmitButton loading={loading} loadingText="Updating…">
          Update password
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}

export default ResetPasswordConfirm;
