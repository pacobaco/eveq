"use client";

import { useEffect, useState } from "react";

export type OverlayView = {
  title: string;
  key: string;
  bpm: string;
  amp: string;
  pedals: string[];
};

export function OverlayPoll({
  initial,
  children,
}: {
  initial: OverlayView;
  children: (overlay: OverlayView) => React.ReactNode;
}) {
  const [overlay, setOverlay] = useState(initial);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const query = window.location.search;
        const response = await fetch(`/api/live/overlay${query}`, { cache: "no-store" });
        if (!response.ok) return;
        const payload = (await response.json()) as { overlay?: OverlayView };
        if (!cancelled && payload.overlay) setOverlay(payload.overlay);
      } catch {
        /* keep the last painted overlay */
      }
    };
    const id = window.setInterval(() => void load(), 2000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return <>{children(overlay)}</>;
}
