import type { Metadata } from 'next';
import Link from 'next/link';
import { isLiveSessionsEnabled, isSetupLocked, liveControlToken } from 'eveq/server';
import { readBrand } from 'eveq/brand';
import { LandingEmbed } from '@/lib/LandingEmbed';
import {
  EMBED_PATH,
  LAUNCH_HEADLINE,
  LAUNCH_KICKER,
  LAUNCH_LEDE,
  MANIFESTO_LINES,
  MANIFESTO_TITLE,
  landingEmbedTitle,
} from '@/lib/launch';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const brand = readBrand();
  return {
    title: `${LAUNCH_HEADLINE} · ${brand.name}`,
    description: LAUNCH_LEDE,
  };
}

export default function HomePage() {
  const brand = readBrand();
  const liveOn = isLiveSessionsEnabled();
  const embedTitle = landingEmbedTitle(brand.name);

  return (
    <main className="zine-main mx-auto w-[min(980px,92vw)] py-10">
      <p className="zine-stamp">{LAUNCH_KICKER}</p>
      <h1 className="zine-headline">{LAUNCH_HEADLINE}</h1>
      <p className="zine-lede">{LAUNCH_LEDE}</p>

      <section className="zine-scrap zine-scrap-tilt mt-10" aria-labelledby="manifesto-heading">
        <p className="zine-tape" aria-hidden="true">
          tape
        </p>
        <h2 id="manifesto-heading" className="zine-scrap-title">
          {MANIFESTO_TITLE}
        </h2>
        <ol className="zine-manifesto">
          {MANIFESTO_LINES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </section>

      <section className="zine-scrap mt-10" aria-labelledby="embed-heading">
        <p className="zine-kicker">example stage</p>
        <h2 id="embed-heading" className="zine-scrap-title">
          {embedTitle}
        </h2>
        <p className="zine-copy">
          {liveOn
            ? `The player below uses the existing ${EMBED_PATH} route. Channel IDs come from the same stream env vars as /live. Johnny Babylon is the example stage.`
            : `When live sessions are on, this page frames the existing ${EMBED_PATH} route. Channel IDs come from the same stream env vars as /live. Johnny Babylon is the example stage.`}
        </p>
        {liveOn ? (
          <div className="zine-embed mt-5">
            <LandingEmbed src={EMBED_PATH} title={embedTitle} />
          </div>
        ) : (
          <p className="zine-fallback mt-5" role="status">
            The live embed stays dark until live sessions are turned on. Set <code>LIVE_SESSIONS_ENABLED</code> and the
            channel vars for your platform. Until then this page still works, and <code>/live</code> stays closed.
          </p>
        )}
        {liveOn ? (
          <p className="zine-copy mt-4">
            <Link href="/live" className="zine-link">
              Open the live page
            </Link>
            {' · '}
            Outside the scheduled window the embed shows a countdown instead of a blank player.
          </p>
        ) : null}
      </section>

      <section className="zine-scrap zine-scrap-tilt-alt mt-10" aria-labelledby="kit-heading">
        <h2 id="kit-heading" className="zine-scrap-title">
          What you get
        </h2>
        <ul className="zine-kit">
          <li>A player for YouTube, Twitch, Kick, Owncast, or HLS</li>
          <li>Discord chat or a join card, plus a saved archive</li>
          <li>OBS overlays for now-playing and gear</li>
          <li>Embeds you can paste onto a site you already own</li>
        </ul>
        <p className="zine-copy mt-4">
          Features stay off or degrade until their environment variables are set. Nothing here auto-posts to YouTube or X.
        </p>
        <p className="zine-copy mt-4">
          {liveOn && liveControlToken() ? (
            <>
              <Link href="/control" className="zine-link">
                Open control
              </Link>
              {' · '}
            </>
          ) : null}
          {!isSetupLocked() ? (
            <Link href="/setup" className="zine-link">
              First-launch setup
            </Link>
          ) : null}
        </p>
      </section>
    </main>
  );
}
