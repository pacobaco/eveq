"use client";

import { OverlayPoll, type OverlayView } from "./OverlayPoll";

export function NowPlayingOverlay({ initial }: { initial: OverlayView }) {
  return (
    <OverlayPoll initial={initial}>
      {(current) => (
        <main className="font-overlay flex min-h-screen w-[1920px] max-w-full items-end p-16">
          <section className="rounded-3xl border border-eveq-accent/50 bg-eveq-bg/80 px-10 py-8">
            <p className="text-sm uppercase tracking-[.28em] text-eveq-accent">Now playing</p>
            <h1 className="mt-3 text-6xl tracking-[-.04em] text-eveq-accent">{current.title || "—"}</h1>
            <p className="mt-4 text-2xl text-eveq-accent/90">
              {current.key || "Key —"}
              {" · "}
              {current.bpm ? `${current.bpm} BPM` : "BPM —"}
            </p>
          </section>
        </main>
      )}
    </OverlayPoll>
  );
}
