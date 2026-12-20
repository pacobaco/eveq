"use client";

import { useEffect } from "react";

export function EmbedResize() {
  useEffect(() => {
    const post = () => {
      const height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      window.parent.postMessage({ type: "babylon-live:resize", height }, "*");
    };
    post();
    const observer = new ResizeObserver(() => post());
    observer.observe(document.documentElement);
    observer.observe(document.body);
    window.addEventListener("load", post);
    const id = window.setInterval(post, 1500);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", post);
      window.clearInterval(id);
    };
  }, []);
  return null;
}
