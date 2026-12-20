import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NowPlayingOverlay } from "@/components/NowPlayingOverlay";
import { openLiveExtras } from "@/lib/live/extras-store";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { mergeOverlay } from "@/lib/live/overlay";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Now playing overlay",
  robots: { index: false, follow: false },
};

export default async function NowPlayingOverlayPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!isLiveSessionsEnabled()) notFound();
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") query.set(key, value);
  }
  const stored = await Promise.resolve(openLiveExtras().getOverlay()).catch(() => null);
  const overlay = mergeOverlay(stored, query);
  return <NowPlayingOverlay initial={overlay} />;
}
