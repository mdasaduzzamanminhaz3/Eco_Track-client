import { useState } from "react";
import { Link } from "react-router-dom";
import { Ic } from "../../components/ui/Icons";
import { Logo } from "../../components/ui/Logo";
import apiClient from "../../services/api-client";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      { name: "Features", href: "#features" },
      { name: "Impact", href: "#impact" },
      { name: "Leaderboard", to: "/leaderboard" },
      { name: "Dashboard", to: "/dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { name: "Sign in", to: "/login" },
      { name: "Create account", to: "/register" },
      { name: "Forgot password", to: "/forgot-password" },
      { name: "Profile", to: "/profile" },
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
        message: res.data?.message || "Thanks — you are on the list.",
      });
    } catch {
      setSubscribeState({
        status: "error",
        message: "Could not subscribe right now. Please try again.",
      });
    }
  };

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Automating individual and corporate eco-logistics through a smart pick-and-drop
              system for a sustainable tomorrow.
            </p>
            <a
              href="https://github.com/mdasaduzzamanminhaz3/Eco_Track-client"
              target="_blank"
              rel="noreferrer"
              aria-label="EcoTrack on GitHub"
              className="icon-btn mt-5"
            >
              <Ic n="github" s={16} />
            </a>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-sm font-bold text-ink">{column.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.name}>
                    {link.to ? (
                      <Link to={link.to} className="text-muted transition-colors hover:text-primary dark:hover:text-accent">
                        {link.name}
                      </Link>
                    ) : (
                      <a href={link.href} className="text-muted transition-colors hover:text-primary dark:hover:text-accent">
                        {link.name}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="text-sm font-bold text-ink">Stay updated</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Get notified about new recycling hubs and Green Points expansions.
            </p>
            {subscribeState.status === "done" ? (
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-primary dark:text-accent" role="status">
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
                  placeholder="Enter email"
                  className="input min-w-0 flex-1"
                />
                <button
                  type="submit"
                  disabled={subscribeState.status === "loading"}
                  className="btn-primary shrink-0 px-3.5"
                  aria-label="Subscribe"
                >
                  <Ic n="arrow-right" s={16} c="#fff" />
                </button>
              </form>
            )}
            {subscribeState.status === "error" && (
              <p className="mt-2 text-[13px] font-medium text-red-600 dark:text-red-400" role="alert">
                {subscribeState.message}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-[13px] text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} <span className="font-semibold text-ink">EcoTrack</span>. Turn waste
            into impact.
          </p>
          <p className="flex items-center gap-1.5">
            <Ic n="leaf" s={13} c="#059669" /> Built for a greener planet
          </p>
        </div>
      </div>
    </footer>
  );
}
