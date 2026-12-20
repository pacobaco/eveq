export function OverlayShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overlay-body min-h-screen bg-transparent text-[var(--live-gold)] antialiased" style={{ background: "transparent" }}>
      {children}
    </div>
  );
}
