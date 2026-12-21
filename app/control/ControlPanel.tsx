"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Status = {
  ok?: boolean;
  state?: string;
  scene?: string;
  countdownSeconds?: number;
  scenes?: { camera?: string; screen?: string };
  error?: string;
};

const BUTTON =
  "min-h-[4.5rem] rounded-3xl px-4 py-5 text-xl font-bold tracking-[-.03em] disabled:opacity-50";

export function ControlPanel() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>({ state: "idle", scene: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/control/status", { credentials: "include" });
    if (response.status === 401 || response.status === 404) {
      setUnlocked(false);
      return;
    }
    if (!response.ok) return;
    const payload = (await response.json()) as Status;
    setStatus(payload);
    setUnlocked(true);
  }, []);

  useEffect(() => {
    void fetch("/api/control/session", { credentials: "include" })
      .then((response) => {
        setUnlocked(response.ok);
        if (response.ok) return refresh();
        return undefined;
      })
      .finally(() => setReady(true));
  }, [refresh]);

  useEffect(() => {
    if (!unlocked) return undefined;
    const id = window.setInterval(() => void refresh(), 2500);
    return () => window.clearInterval(id);
  }, [unlocked, refresh]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/control-sw.js", { scope: "/control" }).catch(() => undefined);
  }, []);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/control/session", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      setToken("");
      if (!response.ok) {
        setMessage(response.status === 404 ? "Control is closed until live sessions and the control token are set." : "That token was not accepted.");
        return;
      }
      setUnlocked(true);
      await refresh();
    } catch {
      setMessage("Could not reach the control endpoint.");
    } finally {
      setBusy(false);
    }
  }

  async function run(action: string, body?: Record<string, string>) {
    setBusy(true);
    setMessage("");
    try {
      const request = fetch(`/api/control/${action}`, {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      if (action === "go-live") {
        const seconds = Number(status.countdownSeconds ?? 0);
        if (seconds > 0) {
          for (let left = seconds; left > 0; left -= 1) {
            setCountdown(left);
            await new Promise((resolve) => window.setTimeout(resolve, 1000));
          }
          setCountdown(null);
        }
      }
      const response = await request;
      const payload = (await response.json().catch(() => ({}))) as Status;
      if (!response.ok) {
        setMessage(payload.error || "Control request failed.");
        return;
      }
      setStatus((current) => ({ ...current, ...payload }));
      setMessage(`${action.replace("-", " ")} · ${payload.state || "ok"}${payload.scene ? ` · ${payload.scene}` : ""}`);
      await refresh();
    } catch {
      setMessage("Could not reach the control endpoint.");
    } finally {
      setBusy(false);
      setCountdown(null);
    }
  }

  const stateLabel = useMemo(() => {
    const state = status.state || "idle";
    const scene = status.scene ? ` · ${status.scene}` : "";
    return `${state}${scene}`;
  }, [status]);

  if (!ready) {
    return <p className="text-eveq-muted">Loading control…</p>;
  }

  if (!unlocked) {
    return (
      <form onSubmit={(event) => void unlock(event)} className="panel grid gap-4 p-6">
        <label className="grid gap-2">
          <span className="text-sm text-eveq-muted">Control token</span>
          <input
            className="field min-h-14 text-lg"
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoComplete="current-password"
            autoCapitalize="off"
            autoCorrect="off"
          />
        </label>
        <button className={`${BUTTON} bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 shadow-glow`} disabled={busy} type="submit">
          Unlock
        </button>
        {message ? <p className="text-sm text-eveq-muted">{message}</p> : null}
        <p className="text-sm text-eveq-muted">The token is stored in an httpOnly cookie and is not shown again.</p>
      </form>
    );
  }

  return (
    <div className="grid gap-4">
      <section className="panel p-5" aria-live="polite">
        <p className="font-mono text-xs uppercase tracking-[.22em] text-eveq-accent">Status</p>
        <p className="mt-2 font-serif text-4xl tracking-[-.05em]">{countdown !== null ? `Going live in ${countdown}` : stateLabel}</p>
      </section>
      <button className={`${BUTTON} bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 shadow-glow`} disabled={busy} onClick={() => void run("go-live")} type="button">
        Go Live
      </button>
      <div className="grid grid-cols-2 gap-3">
        <button className={`${BUTTON} border border-eveq-accent/50`} disabled={busy} onClick={() => void run("stop")} type="button">
          Stop
        </button>
        <button className={`${BUTTON} border border-eveq-accent/50`} disabled={busy} onClick={() => void run("save-replay")} type="button">
          Save Replay
        </button>
        <button
          className={`${BUTTON} border border-eveq-accent/50`}
          disabled={busy}
          onClick={() => void run("switch-camera", { target: "camera" })}
          type="button"
        >
          Switch Camera
        </button>
        <button
          className={`${BUTTON} border border-eveq-accent/50`}
          disabled={busy}
          onClick={() => void run("switch-scene", { target: "screen" })}
          type="button"
        >
          Screen
        </button>
      </div>
      {message ? <p className="text-sm text-eveq-muted">{message}</p> : null}
      <p className="text-sm text-eveq-muted">
        Add this page to your Home Screen. iPhone and iPad: Share → Add to Home Screen. Android: Install app or Add to Home screen.
      </p>
    </div>
  );
}
