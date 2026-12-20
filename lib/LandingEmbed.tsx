'use client';

import { useEffect, useRef } from 'react';

/** Same-origin iframe of /embed/player. Honors eveq:resize from the embed page. */
export function LandingEmbed({ src, title }: { src: string; title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!event.data || event.data.type !== 'eveq:resize') return;
      const height = Number(event.data.height);
      if (!frameRef.current || !Number.isFinite(height) || height <= 0) return;
      frameRef.current.style.height = `${Math.max(Math.ceil(height), 280)}px`;
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <iframe
      ref={frameRef}
      src={src}
      title={title}
      className="zine-embed-frame"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
