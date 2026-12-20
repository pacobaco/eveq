"use client";

import { useEffect, useState } from "react";

type Labels = {
  countdown: string;
  hours: string;
  minutes: string;
  seconds: string;
};

function parts(targetIso: string, nowMs: number) {
  const totalMs = Math.max(0, new Date(targetIso).getTime() - nowMs);
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** Countdown to the next session start. */
export function LiveCountdown({
  targetIso,
  nowIso,
  labels,
}: {
  targetIso: string;
  nowIso: string;
  labels: Labels;
}) {
  const [time, setTime] = useState(() => parts(targetIso, new Date(nowIso).getTime()));

  useEffect(() => {
    const tick = () => setTime(parts(targetIso, Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.22em] text-eveq-accent">{labels.countdown}</p>
      <div className="mt-4 grid grid-cols-3 gap-3" aria-live="polite">
        {[
          [time.hours, labels.hours],
          [time.minutes, labels.minutes],
          [time.seconds, labels.seconds],
        ].map(([value, label]) => (
          <div key={String(label)} className="rounded-2xl border border-white/10 bg-black/30 p-4 text-center">
            <strong className="block font-serif text-4xl tracking-[-.04em]">{String(value).padStart(2, "0")}</strong>
            <span className="text-sm text-eveq-muted">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
