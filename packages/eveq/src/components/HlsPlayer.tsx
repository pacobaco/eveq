"use client";

import { useEffect, useRef } from "react";

/** Lightweight HLS player. Safari can play HLS natively; other browsers load hls.js. */
export function HlsPlayer({ src, title, poster }: { src: string; title: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return;
    }
    let cancelled = false;
    let hls: { destroy: () => void } | null = null;
    void import("hls.js").then((mod) => {
      if (cancelled || !ref.current) return;
      const Hls = mod.default;
      if (!Hls.isSupported()) {
        ref.current.src = src;
        return;
      }
      const instance = new Hls();
      instance.loadSource(src);
      instance.attachMedia(ref.current);
      hls = instance;
    });
    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [src]);

  return (
    <video
      ref={ref}
      className="aspect-video w-full bg-black"
      controls
      playsInline
      poster={poster}
      title={title}
    />
  );
}
