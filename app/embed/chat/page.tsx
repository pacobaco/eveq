import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmbedResize, LiveChat } from 'eveq/components';
import { discordChatConfigured, discordJoinUrl, isLiveSessionsEnabled, readLiveConfig, todayWindow } from 'eveq/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Embed chat',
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
            title: 'Live chat',
            empty: 'No messages yet.',
            unavailable: 'A read-only chat view appears here when the Discord bot is connected.',
            readonly: 'Read-only view. Join Discord to talk.',
          }}
        />
      ) : (
        <section className="panel p-6">
          <h2 className="text-2xl font-bold">Session chat</h2>
          <p className="mt-3 text-eveq-muted">Chat lives on Discord. This embed does not open a signup.</p>
          {joinUrl ? (
            <a href={joinUrl} className="mt-5 inline-block rounded-full bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 px-5 py-3 font-bold shadow-glow" rel="noreferrer" target="_blank">
              Join the Discord chat ↗
            </a>
          ) : (
            <p className="mt-4 text-sm text-eveq-muted">The Discord invite is not set yet.</p>
          )}
        </section>
      )}
    </main>
  );
}
