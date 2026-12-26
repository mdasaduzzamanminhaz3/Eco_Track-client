import { Link } from "react-router-dom";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { Ic } from "../components/ui/Icons";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col bg-canvas">
      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="max-w-md text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent-soft text-primary dark:text-accent">
            <Ic n="leaf" s={30} />
          </span>
          <p className="mt-6 text-6xl font-extrabold tracking-tight text-ink">404</p>
          <h1 className="mt-2 text-xl font-bold text-ink">Page not found</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            The page you're looking for doesn't exist or has been moved. Let's get you back to
            recycling.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary px-6 py-3">
              Go home
            </Link>
            <Link to="/dashboard" className="btn-outline px-6 py-3">
              Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
