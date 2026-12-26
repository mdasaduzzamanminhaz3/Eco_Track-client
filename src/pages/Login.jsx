import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuthContext } from "../hooks/useAuthContext";
import { AuthLayout, PasswordInput, SubmitButton } from "../components/ui/AuthLayout";

export function Login() {
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo =
    typeof location.state?.from === "string" && location.state.from.startsWith("/")
      ? location.state.from
      : "/dashboard";
  const { loginUser, error: authError } = useAuthContext();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: "", password: "" } });

  async function onSubmit(data) {
    setLocalError("");
    setLoading(true);
    const result = await loginUser({ email: data.email, password: data.password });
    setLoading(false);
    if (result?.success) {
      navigate(returnTo, { replace: true });
    } else {
      setLocalError(result?.message || "Invalid credentials. Please try again.");
    }
  }

  const displayError = localError || authError;

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Sign in to book pickups and check your points balance."
      footer={
        <>
          New to EcoTrack?{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline dark:text-accent">
            Create account
          </Link>
        </>
      }
    >
      {displayError && (
        <div className="alert-error mb-5" role="alert">
          {displayError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@mail.com"
            aria-invalid={Boolean(errors.email)}
            className={`input ${errors.email ? "input-error" : ""}`}
            {...register("email", {
              required: "Email is required",
              pattern: { value: /^\S+@\S+$/i, message: "Invalid email address" },
            })}
          />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="text-[13px] font-medium text-muted">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-[13px] font-semibold text-primary hover:underline dark:text-accent"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password}
            aria-invalid={Boolean(errors.password)}
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "Password must be at least 8 characters" },
            })}
          />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
        </div>

        <SubmitButton loading={loading} loadingText="Signing in…">
          Sign in
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
