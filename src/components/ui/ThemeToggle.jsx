import { Ic } from "./Icons";
import { useTheme } from "../../hooks/useTheme";

export function ThemeToggle({ className = "" }) {
  const { dark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Light mode" : "Dark mode"}
      className={`icon-btn ${className}`}
    >
      <Ic n={dark ? "sun" : "moon"} s={17} />
    </button>
  );
}
