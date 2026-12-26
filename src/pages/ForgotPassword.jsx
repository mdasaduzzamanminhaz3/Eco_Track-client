import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authApiClient from "../services/auth-api-client";
import { AuthLayout, SubmitButton } from "../components/ui/AuthLayout";
import { Ic } from "../components/ui/Icons";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", message }
  const navigate = useNavigate();

  const handleReset = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await authApiClient.post("auth/users/reset_password/", { email });
      setStatus({
        type: "success",
        message: "Password reset email has been sent. Check your inbox for the reset link.",
      });
      setTimeout(() => navigate("/login"), 2500);
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.detail || "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Enter your email to receive a reset link."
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

      <form onSubmit={handleReset} className="space-y-4">
        <div>
          <label htmlFor="forgot-email" className="label">
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@mail.com"
            className="input"
          />
        </div>
        <SubmitButton loading={loading} loadingText="Sending…">
          Send reset link
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
