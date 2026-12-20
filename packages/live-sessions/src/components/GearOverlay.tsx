"use client";

import { OverlayPoll, type OverlayView } from "./OverlayPoll";

export function GearOverlay({ initial }: { initial: OverlayView }) {
  return (
    <OverlayPoll initial={initial}>
      {(current) => (
        <main className="font-overlay grid min-h-screen w-[1920px] max-w-full grid-cols-[1fr_280px] items-end gap-8 p-16">
          <section className="rounded-3xl border border-[var(--live-gold)]/50 bg-[var(--live-bg)]/80 px-10 py-8">
            <p className="text-sm uppercase tracking-[.28em] text-[var(--live-gold)]">Gear</p>
            <h1 className="mt-3 text-4xl text-[var(--live-gold)]">{current.amp || "Amp"}</h1>
            <ol className="mt-5 flex flex-wrap gap-3">
              {(current.pedals.length ? current.pedals : ["Pedal chain"]).map((pedal) => (
                <li key={pedal} className="rounded-full border border-[var(--live-gold)]/40 px-4 py-2 text-xl text-[var(--live-gold)]">
                  {pedal}
                </li>
              ))}
            </ol>
          </section>
          <aside className="rounded-3xl border border-[var(--live-gold)]/50 bg-[var(--live-bg)]/80 px-6 py-8 text-center">
            <p className="text-sm uppercase tracking-[.28em] text-[var(--live-gold)]">Tuner</p>
            <p className="mt-6 text-5xl text-[var(--live-gold)]">—</p>
            <p className="mt-3 text-lg text-[var(--live-gold)]/80">Standby</p>
          </aside>
        </main>
      )}
    </OverlayPoll>
  );
}
