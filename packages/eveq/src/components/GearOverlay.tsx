"use client";

import { OverlayPoll, type OverlayView } from "./OverlayPoll";

export function GearOverlay({ initial }: { initial: OverlayView }) {
  return (
    <OverlayPoll initial={initial}>
      {(current) => (
        <main className="font-overlay grid min-h-screen w-[1920px] max-w-full grid-cols-[1fr_280px] items-end gap-8 p-16">
          <section className="rounded-3xl border border-eveq-accent/50 bg-eveq-bg/80 px-10 py-8">
            <p className="text-sm uppercase tracking-[.28em] text-eveq-accent">Gear</p>
            <h1 className="mt-3 text-4xl text-eveq-accent">{current.amp || "Amp"}</h1>
            <ol className="mt-5 flex flex-wrap gap-3">
              {(current.pedals.length ? current.pedals : ["Pedal chain"]).map((pedal) => (
                <li key={pedal} className="rounded-full border border-eveq-accent/40 px-4 py-2 text-xl text-eveq-accent">
                  {pedal}
                </li>
              ))}
            </ol>
          </section>
          <aside className="rounded-3xl border border-eveq-accent/50 bg-eveq-bg/80 px-6 py-8 text-center">
            <p className="text-sm uppercase tracking-[.28em] text-eveq-accent">Tuner</p>
            <p className="mt-6 text-5xl text-eveq-accent">—</p>
            <p className="mt-3 text-lg text-eveq-accent/80">Standby</p>
          </aside>
        </main>
      )}
    </OverlayPoll>
  );
}
