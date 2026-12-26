import { Link } from "react-router-dom";
import { Logo, LogoMark } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="flex h-[68px] items-center justify-between border-b border-line px-4 sm:px-6">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="grid-pattern-paper flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md border border-line bg-surface p-8">
          <div className="flex items-center justify-between">
            <LogoMark size={44} />
            <p className="num text-5xl font-semibold text-accent">404</p>
          </div>
          <h1 className="mt-6 text-2xl font-extrabold">This stop is not on the route.</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            The page you asked for does not exist or has moved. Head back to the service page
            or your dashboard.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/" className="btn-accent px-6">
              Service page
            </Link>
            <Link to="/dashboard" className="btn-outline px-6">
              Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
