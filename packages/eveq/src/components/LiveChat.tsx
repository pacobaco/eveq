"use client";

import { useEffect, useState } from "react";

type ChatMessage = {
  id: string;
  author: string;
  content: string;
  createdAt: string;
};

type Labels = {
  title: string;
  empty: string;
  unavailable: string;
  readonly: string;
};

/** Read-only Discord chat panel. Polls `/api/live/chat` while `live` is true. */
export function LiveChat({
  sessionId,
  labels,
  initialMessages = [],
  live = true,
}: {
  sessionId: string;
  labels: Labels;
  initialMessages?: ChatMessage[];
  live?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [available, setAvailable] = useState(initialMessages.length > 0 || !live);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch(`/api/live/chat?sessionId=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
        if (!response.ok) return;
        const payload = (await response.json()) as { available?: boolean; messages?: ChatMessage[] };
        if (cancelled) return;
        setAvailable(Boolean(payload.available));
        if (Array.isArray(payload.messages)) setMessages(payload.messages);
      } catch {
        if (!cancelled) setAvailable(false);
      }
    };
    void load();
    const id = window.setInterval(() => void load(), 5000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [live, sessionId]);

  return (
    <section className="panel p-6">
      <h2 className="text-2xl font-bold">{labels.title}</h2>
      <p className="mt-2 text-sm text-eveq-muted">{labels.readonly}</p>
      <div className="mt-4 max-h-[28rem] space-y-3 overflow-y-auto">
        {messages.length === 0 ? (
          <p className="text-eveq-muted">{available || !live ? labels.empty : labels.unavailable}</p>
        ) : (
          messages.map((message) => (
            <article key={message.id} className="rounded-2xl border border-white/10 p-3">
              <p className="text-sm font-bold text-eveq-accent">{message.author}</p>
              <p className="mt-1 whitespace-pre-wrap text-eveq-ink">{message.content}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
