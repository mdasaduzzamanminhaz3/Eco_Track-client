import { useState } from "react";
import { motion } from "framer-motion";
import { Ic } from "./Icons";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { AuthDots } from "./AuthDots";

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative grid min-h-screen bg-canvas lg:grid-cols-[1fr_1.1fr]">
      {/* Branding panel (desktop) */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-emerald-700 to-emerald-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <AuthDots />
        <div className="relative">
          <span className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/15">
              <Ic n="leaf" s={17} c="#fff" />
            </span>
            <span className="text-[19px] font-extrabold tracking-tight">EcoTrack</span>
          </span>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight">
            Turn your waste into measurable impact.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-emerald-50/85">
            Schedule pickups, meet verified recyclers, and earn Green Points for every kilogram
            you divert from landfill.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm font-medium">
            {["Verified local recyclers", "Live pickup tracking", "CO₂ savings on your dashboard"].map(
              (item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
                    <Ic n="check" s={12} c="#fff" />
                  </span>
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>
        <p className="relative text-[13px] text-emerald-50/70">
          Join a community recycling smarter, together.
        </p>
      </aside>

      {/* Form side */}
      <main className="relative flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <div className="card p-6 sm:p-8">
            <h1 className="text-[22px] font-extrabold tracking-tight text-ink">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-5 text-center text-sm text-muted">{footer}</div>}
        </motion.div>
      </main>
    </div>
  );
}

export function PasswordInput({ id, error, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        className={`input pr-11 ${error ? "input-error" : ""}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink"
      >
        <Ic n={visible ? "eye-off" : "eye"} s={17} />
      </button>
    </div>
  );
}

export function SubmitButton({ loading, loadingText, children }) {
  return (
    <button type="submit" disabled={loading} className="btn-primary w-full py-3">
      {loading ? (
        <>
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
            aria-hidden="true"
          />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
