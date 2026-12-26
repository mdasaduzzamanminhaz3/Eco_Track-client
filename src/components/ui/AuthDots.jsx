// Subtle dot texture used on the auth branding panel.
export function AuthDots() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-20"
      style={{
        backgroundImage: "radial-gradient(rgba(255,255,255,0.55) 1.2px, transparent 1.2px)",
        backgroundSize: "26px 26px",
      }}
    />
  );
}
