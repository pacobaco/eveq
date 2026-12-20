import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveChat } from "@/components/LiveChat";
import { EmbedResize } from "@/components/EmbedResize";
import { discordChatConfigured, discordJoinUrl, readLiveConfig } from "@/lib/live/config";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { todayWindow } from "@/lib/live/schedule";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live chat",
  robots: { index: false, follow: false },
};

export default function EmbedChatPage() {
  if (!isLiveSessionsEnabled()) notFound();
  const config = readLiveConfig();
  const joinUrl = discordJoinUrl(config);
  const chatOn = discordChatConfigured(config);
  const window = todayWindow(config);

  return (
    <main className="p-4">
      <EmbedResize />
      {chatOn ? (
        <LiveChat
          sessionId={window.id}
          labels={{
            title: "Live chat",
            empty: "No messages yet.",
            unavailable: "A read-only chat view appears here when the Discord bot is connected.",
            readonly: "Read-only view. Join Discord to talk.",
          }}
        />
      ) : (
        <section className="panel p-6">
          <h2 className="text-2xl font-bold">Session chat</h2>
          <p className="mt-3 text-babylon-muted">Chat lives on Discord. This site does not open a signup for the live session.</p>
          {joinUrl ? (
            <a href={joinUrl} className="mt-5 inline-block rounded-full bg-gradient-to-r from-babylon-amber to-babylon-red px-5 py-3 font-bold shadow-glow" rel="noreferrer" target="_blank">
              Join the Discord chat ↗
            </a>
          ) : (
            <p className="mt-4 text-sm text-babylon-muted">The Discord invite is not set yet.</p>
          )}
        </section>
      )}
    </main>
  );
}
