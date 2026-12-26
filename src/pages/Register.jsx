import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { useAuthContext } from "../hooks/useAuthContext";
import { AuthLayout, PasswordInput, SubmitButton } from "../components/ui/AuthLayout";
import { Ic } from "../components/ui/Icons";

const ROLES = [
  { v: "user", ic: "user", t: "Normal user", sub: "Schedule pickups" },
  { v: "recycler", ic: "recycle", t: "Recycler", sub: "Accept pickups" },
];

export function Register() {
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  const { registerUser, error: authError } = useAuthContext();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: { first_name: "", last_name: "", email: "", password: "", re_password: "" },
  });
  // useWatch (not watch()) so React Compiler can memoize this component.
  const passwordValue = useWatch({ control, name: "password" });

  async function onSubmit(data) {
    setLocalError("");
    setLoading(true);
    const result = await registerUser({
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password: data.password,
      re_password: data.re_password,
      role: role.toUpperCase(),
    });
    setLoading(false);
    if (result?.success) {
      navigate("/login", { replace: true });
    } else {
      setLocalError(result?.message || "Registration failed. Please try again.");
    }
  }

  const displayError = localError || authError;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Households book pickups and earn points. Recyclers collect on a route."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline dark:text-accent">
            Sign in
          </Link>
        </>
      }
    >
      {displayError && (
        <div className="alert-error mb-5" role="alert">
          {displayError}
        </div>
      )}

      {/* Role selector */}
      <div className="mb-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
        {ROLES.map((r) => {
          const selected = role === r.v;
          return (
            <button
              key={r.v}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setRole(r.v)}
              className={`cursor-pointer rounded-md border p-3.5 text-left transition-colors ${
                selected
                  ? "border-accent bg-accent-soft"
                  : "border-line bg-surface hover:bg-soft"
              }`}
            >
              <span className={selected ? "text-ink" : "text-muted"}>
                <Ic n={r.ic} s={18} />
              </span>
              <span className="mt-2 block text-sm font-semibold text-ink">{r.t}</span>
              <span className="block text-xs text-muted">{r.sub}</span>
            </button>
          );
        })}
      </div>

      {role === "recycler" && (
        <p className="mb-5 flex items-start gap-2 rounded-md border border-line bg-accent-soft px-4 py-3 text-[13px] leading-relaxed font-medium text-ink" role="note">
          <Ic n="shield" s={16} />
          Recycler accounts need admin approval before you can see pickup
          locations or accept jobs. You can sign in right away and we will
          show your approval status on your dashboard.
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
          <div>
            <label htmlFor="register-first-name" className="label">
              First name
            </label>
            <input
              id="register-first-name"
              autoComplete="given-name"
              placeholder="Asaduzzaman"
              aria-invalid={Boolean(errors.first_name)}
              className={`input ${errors.first_name ? "input-error" : ""}`}
              {...register("first_name", { required: "First name is required" })}
            />
            {errors.first_name && <span className="field-error">{errors.first_name.message}</span>}
          </div>
          <div>
            <label htmlFor="register-last-name" className="label">
              Last name
            </label>
            <input
              id="register-last-name"
              autoComplete="family-name"
              placeholder="Minhaz"
              aria-invalid={Boolean(errors.last_name)}
              className={`input ${errors.last_name ? "input-error" : ""}`}
              {...register("last_name", { required: "Last name is required" })}
            />
            {errors.last_name && <span className="field-error">{errors.last_name.message}</span>}
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="label">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@mail.com"
            aria-invalid={Boolean(errors.email)}
            className={`input ${errors.email ? "input-error" : ""}`}
            {...register("email", { required: "Email is required" })}
          />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </div>

        <div>
          <label htmlFor="register-password" className="label">
            Password
          </label>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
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

        <div>
          <label htmlFor="register-re-password" className="label">
            Confirm password
          </label>
          <PasswordInput
            id="register-re-password"
            autoComplete="new-password"
            placeholder="••••••••"
            error={errors.re_password}
            aria-invalid={Boolean(errors.re_password)}
            {...register("re_password", {
              required: "Confirm password is required",
              validate: (value) => value === passwordValue || "Passwords do not match!",
            })}
          />
          {errors.re_password && <span className="field-error">{errors.re_password.message}</span>}
        </div>

        <SubmitButton loading={loading} loadingText="Creating account…">
          Create account
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
