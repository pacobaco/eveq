"use client";

import { useState } from "react";

type Copy = {
  sessionId: string;
  discord: string;
  youtube: string;
  x: string;
  watchUrl: string;
};

export function LiveAdminPanel() {
  const [secret, setSecret] = useState("");
  const [copy, setCopy] = useState<Copy | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/live/admin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ secret }),
      });
      if (!response.ok) {
        setStatus(response.status === 401 ? "That secret was not accepted." : "Admin is closed.");
        return;
      }
      const payload = (await response.json()) as { copy?: Copy };
      if (payload.copy) setCopy(payload.copy);
    } catch {
      setStatus("Could not reach the admin endpoint.");
    } finally {
      setBusy(false);
    }
  }

  async function announce() {
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/live/going-live", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
        body: JSON.stringify({}),
      });
      const payload = (await response.json()) as { alreadyAnnounced?: boolean; webhookPosted?: boolean; webhookSkipped?: boolean; copy?: Copy };
      if (!response.ok) {
        setStatus("Could not record the going-live announcement.");
        return;
      }
      if (payload.copy) setCopy(payload.copy);
      if (payload.alreadyAnnounced) setStatus("This session was already announced. Discord was not posted again.");
      else if (payload.webhookPosted) setStatus("Discord webhook posted once for this session.");
      else if (payload.webhookSkipped) setStatus("Copy is ready. Discord webhook is off until DISCORD_LIVE_WEBHOOK_URL is set.");
      else setStatus("Announcement saved. The Discord webhook did not accept the post.");
    } catch {
      setStatus("Could not reach the going-live endpoint.");
    } finally {
      setBusy(false);
    }
  }

  if (!copy) {
    return (
      <form onSubmit={(event) => void unlock(event)} className="panel mt-8 grid gap-4 p-6">
        <label className="grid gap-2">
          <span className="text-sm text-babylon-muted">Admin secret</span>
          <input className="field" type="password" value={secret} onChange={(event) => setSecret(event.target.value)} autoComplete="current-password" />
        </label>
        <button className="rounded-full bg-gradient-to-r from-babylon-amber to-babylon-red px-5 py-3 font-bold shadow-glow" disabled={busy} type="submit">
          Unlock
        </button>
        {status ? <p className="text-sm text-babylon-muted">{status}</p> : null}
      </form>
    );
  }

  return (
    <div className="mt-8 grid gap-6">
      <section className="panel p-6">
        <h2 className="text-2xl font-bold">Going-live copy</h2>
        <p className="mt-2 text-sm text-babylon-muted">Session {copy.sessionId}. Copy these posts yourself. This site never posts to YouTube or X.</p>
        <CopyBlock label="YouTube community post" value={copy.youtube} />
        <CopyBlock label="X post" value={copy.x} />
        <CopyBlock label="Discord message" value={copy.discord} />
        <button className="mt-5 rounded-full border border-babylon-gold/60 px-5 py-3 font-bold hover:border-babylon-gold" disabled={busy} onClick={() => void announce()} type="button">
          Record going-live (Discord webhook if configured)
        </button>
        {status ? <p className="mt-3 text-sm text-babylon-muted">{status}</p> : null}
      </section>
    </div>
  );
}

function CopyBlock({ label, value }: { label: string; value: string }) {
  return (
    <label className="mt-4 grid gap-2">
      <span className="font-mono text-xs uppercase tracking-[.2em] text-babylon-gold">{label}</span>
      <textarea className="field min-h-[12rem] font-mono text-sm" readOnly value={value} />
    </label>
  );
}
