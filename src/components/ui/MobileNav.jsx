import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ic } from "./Icons";

/* Mobile app shell pieces: a bottom tab bar (thumb navigation, like a
   native app) and a bottom sheet for secondary destinations.
   Flat paper/ink surfaces, safe-area aware, reduced-motion handled by
   the global CSS rule + framer-motion defaults. */

export function TabBar({ tabs, activeKey, onSelect, layoutId = "tabbar-active", className = "md:hidden", label = "Primary" }) {
  return (
    <nav
      aria-label={label}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_28px_-18px_rgba(28,36,32,0.4)] ${className}`}
    >
      <ul className="grid h-16" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
        {tabs.map((tab) => {
          const active = activeKey === tab.k;
          if (tab.center) {
            return (
              <li key={tab.k} className="relative">
                <button
                  type="button"
                  onClick={() => onSelect(tab.k)}
                  aria-current={active ? "page" : undefined}
                  aria-label={tab.l}
                  className="flex h-full w-full cursor-pointer flex-col items-center justify-end gap-0.5 pb-1.5 text-[11px] font-semibold text-ink transition-transform active:scale-95"
                >
                  <span
                    className={`-mt-7 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-canvas text-white shadow-[0_12px_24px_-10px_rgba(228,87,46,0.7)] transition-colors ${
                      active ? "bg-accent-hover" : "bg-accent"
                    }`}
                  >
                    <Ic n={tab.ic} s={24} c="#fff" />
                  </span>
                  {tab.l}
                </button>
              </li>
            );
          }
          return (
            <li key={tab.k}>
              <button
                type="button"
                onClick={() => onSelect(tab.k)}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] transition-transform active:scale-95 ${
                  active ? "font-bold text-primary" : "font-medium text-muted"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={layoutId}
                    aria-hidden="true"
                    className="absolute inset-x-5 top-0 h-[3px] rounded-b bg-accent"
                    transition={{ type: "spring", stiffness: 520, damping: 42 }}
                  />
                )}
                <span
                  className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-accent-soft text-accent" : ""
                  }`}
                >
                  <Ic n={tab.ic} s={21} />
                  {tab.badge > 0 && (
                    <span className="num absolute -top-1 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-0.5 text-[10px] font-semibold text-white">
                      {tab.badge > 9 ? "9+" : tab.badge}
                    </span>
                  )}
                </span>
                {tab.l}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* Slide-up sheet with drag-handle look, backdrop and Escape close —
   the app pattern for "More" menus. */
export function BottomSheet({ open, onClose, label, children, className = "md:hidden" }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className={className}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-black/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-3xl border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-18px_44px_-18px_rgba(28,36,32,0.5)]"
          >
            <div className="sticky top-0 z-10 flex justify-center bg-surface pt-2.5 pb-1" aria-hidden="true">
              <span className="h-1.5 w-11 rounded-full bg-line" />
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
