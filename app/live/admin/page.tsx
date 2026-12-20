import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveAdminPanel } from "@/components/LiveAdminPanel";
import { isLiveSessionsEnabled, liveAdminSecret } from "@/lib/live/flags";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live admin",
  robots: { index: false, follow: false },
};

export default function LiveAdminPage() {
  if (!isLiveSessionsEnabled() || !liveAdminSecret()) notFound();
  return (
    <main className="mx-auto w-[min(800px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-babylon-gold">Live admin</p>
      <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">Going-live copy</h1>
      <p className="mt-4 text-babylon-muted">Protected operator page. YouTube and X posts are copy-ready only. Nothing is published to those platforms from here.</p>
      <LiveAdminPanel />
    </main>
  );
}
