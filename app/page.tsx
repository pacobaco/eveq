import Link from 'next/link';
import { isLiveSessionsEnabled } from 'eveq/server';
import { readBrand } from 'eveq/brand';

export default function HomePage() {
  const brand = readBrand();
  const liveOn = isLiveSessionsEnabled();

  return (
    <main className="mx-auto w-[min(880px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-eveq-accent">eveq</p>
      <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">{brand.name} live sessions</h1>
      <p className="mt-5 max-w-3xl text-lg text-eveq-muted">
        Standalone player, Discord chat, archive, lessons, going-live copy, and OBS overlays. Features stay off or degrade until their environment variables are set.
      </p>
      {liveOn ? (
        <Link href="/live" className="mt-8 inline-block rounded-full bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 px-5 py-3 font-bold shadow-glow">
          Open the live page
        </Link>
      ) : (
        <p className="panel mt-8 p-6 text-eveq-muted">
          Live sessions are off. Set <code>LIVE_SESSIONS_ENABLED</code> to turn on <code>/live</code>, the archive, lessons, overlays, and admin.
        </p>
      )}
    </main>
  );
}
