"use client";

import { useEffect } from "react";

/** Posts the embed document height to the host page for public/embed.js auto-resize. */
export function EmbedResize() {
  useEffect(() => {
    const post = () => {
      const height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      window.parent.postMessage({ type: "eveq:resize", height }, "*");
    };
    post();
    const observer = new ResizeObserver(() => post());
    observer.observe(document.documentElement);
    window.addEventListener("load", post);
    const id = window.setInterval(post, 1000);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", post);
      window.clearInterval(id);
    };
  }, []);
  return null;
}
