import { useState } from "react";
import { Link } from "react-router-dom";
import { Ic } from "../../components/ui/Icons";
import { Logo } from "../../components/ui/Logo";
import apiClient from "../../services/api-client";

const COLUMNS = [
  {
    title: "Service",
    links: [
      { name: "How it works", to: "/#how" },
      { name: "What we collect", to: "/#collect" },
      { name: "For recyclers", to: "/#recyclers" },
      { name: "About us", to: "/about" },
      { name: "Leaderboard", to: "/leaderboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { name: "Sign in", to: "/login" },
      { name: "Create account", to: "/register" },
      { name: "Forgot password", to: "/forgot-password" },
      { name: "Dashboard", to: "/dashboard" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribeState, setSubscribeState] = useState({ status: "idle", message: "" });

  const handleSubscribe = async (event) => {
    event.preventDefault();
    if (!email.trim() || subscribeState.status === "loading") return;
    setSubscribeState({ status: "loading", message: "" });
    try {
      const res = await apiClient.post("/newsletter/", { email: email.trim() });
      setSubscribeState({
        status: "done",
        message: res.data?.message || "Subscribed. We will email you when collection opens near you.",
      });
    } catch {
      setSubscribeState({
        status: "error",
        message: "Could not subscribe right now. Please try again.",
      });
    }
  };

  return (
    <footer id="about" className="scroll-mt-24 border-t border-rail-line bg-rail text-rail-ink">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div className="col-span-2 sm:col-span-1">
            <Logo tone="paper" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-rail-muted">
              Waste pickup for households across Bangladesh. We weigh at your door, you earn points for
              every kilogram.
            </p>
            <a
              href="https://github.com/mdasaduzzamanminhaz3/Eco_Track-client"
              target="_blank"
              rel="noreferrer"
              aria-label="EcoTrack on GitHub"
              className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-md border border-rail-line text-rail-muted transition-colors hover:border-rail-muted hover:text-rail-ink"
            >
              <Ic n="github" s={16} />
            </a>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-rail-muted uppercase">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-1 text-sm">
                {column.links.map((link) => (
                  <li key={link.name}>
                    {link.to ? (
                      <Link to={link.to} className="inline-flex min-h-11 items-center text-rail-ink/85 transition-colors hover:text-accent">
                        {link.name}
                      </Link>
                    ) : (
                      <a href={link.href} className="inline-flex min-h-11 items-center text-rail-ink/85 transition-colors hover:text-accent">
                        {link.name}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 sm:col-span-1">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-rail-muted uppercase">
              Coverage alerts
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-rail-muted">
              One email when collection opens in your area. No weekly newsletter.
            </p>
            {subscribeState.status === "done" ? (
              <p
                className="mt-4 flex items-center gap-2 rounded-md border border-rail-line bg-rail-soft px-4 py-3 text-sm font-medium"
                role="status"
              >
                <Ic n="check" s={15} /> {subscribeState.message}
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="min-h-11 min-w-0 flex-1 rounded-md border border-rail-line bg-rail-soft px-3.5 py-2.5 text-sm text-rail-ink outline-none placeholder:text-rail-muted/70 focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={subscribeState.status === "loading"}
                  className="btn-accent shrink-0 px-4"
                >
                  {subscribeState.status === "loading" ? "Sending…" : "Subscribe"}
                </button>
              </form>
            )}
            {subscribeState.status === "error" && (
              <p className="mt-2 text-[13px] font-medium text-[#f2a49e]" role="alert">
                {subscribeState.message}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-rail-line pt-6 font-mono text-[11px] tracking-[0.08em] text-rail-muted uppercase sm:flex-row">
          <p>© {new Date().getFullYear()} EcoTrack — Bangladesh</p>
          <p>Collection Sat–Thu · Points paid on actual weight</p>
        </div>
      </div>
    </footer>
  );
}
