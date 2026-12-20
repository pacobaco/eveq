"use client";

import { useMemo, useState } from "react";
import {
  buildBridgeConfigFile,
  buildEnvSnippet,
  emptySetupDraft,
  localConnectionTests,
  normalizeSetupDraft,
  validateSetupDraft,
  type SetupDraft,
} from "eveq/setup";

const PLATFORMS = ["youtube", "twitch", "kick", "owncast", "hls"] as const;
const PLATFORM_LABELS: Record<(typeof PLATFORMS)[number], string> = {
  youtube: "YouTube",
  twitch: "Twitch",
  kick: "Kick",
  owncast: "Owncast",
  hls: "HLS",
};
const STEPS = ["Platform", "Channel", "Discord", "Screen", "Bridge", "Review"] as const;

function randomToken(bytes = 24): string {
  const data = new Uint8Array(bytes);
  crypto.getRandomValues(data);
  return Array.from(data, (value) => value.toString(16).padStart(2, "0")).join("");
}

function randomPairingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const data = new Uint8Array(8);
  crypto.getRandomValues(data);
  return Array.from(data, (value) => alphabet[value % alphabet.length]).join("");
}

export function SetupWizard({ origin }: { origin: string }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<SetupDraft>(() => emptySetupDraft());
  const [secretsReady, setSecretsReady] = useState(false);
  const [pairingVisible, setPairingVisible] = useState("");
  const [copied, setCopied] = useState("");
  const errors = useMemo(() => validateSetupDraft(draft), [draft]);
  const tests = useMemo(() => localConnectionTests(draft), [draft]);
  const redacted = useMemo(() => buildEnvSnippet(draft, { redact: true }), [draft]);
  const bridgeFile = useMemo(() => buildBridgeConfigFile(draft, origin), [draft, origin]);

  function update(patch: Partial<SetupDraft>) {
    setDraft((current) => normalizeSetupDraft({ ...current, ...patch }));
  }

  function ensureSecrets() {
    setDraft((current) => {
      const pairingCode = current.pairingCode || randomPairingCode();
      setPairingVisible(pairingCode);
      return normalizeSetupDraft({
        ...current,
        controlToken: current.controlToken || randomToken(),
        bridgeSecret: current.bridgeSecret || randomToken(),
        pairingCode,
      });
    });
    setSecretsReady(true);
  }

  async function copy(kind: "env" | "bridge") {
    const value = kind === "env" ? buildEnvSnippet(draft) : bridgeFile;
    await navigator.clipboard.writeText(value);
    setCopied(kind === "env" ? "Env snippet copied. Secret values were copied, not shown." : "Bridge config copied.");
  }

  function download(kind: "env" | "bridge") {
    const value = kind === "env" ? buildEnvSnippet(draft) : bridgeFile;
    const blob = new Blob([value], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = kind === "env" ? "eveq.env" : "eveq-bridge.config.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6">
      <ol className="flex flex-wrap gap-2 text-sm text-eveq-muted">
        {STEPS.map((label, index) => (
          <li key={label} className={index === step ? "text-eveq-ink" : ""}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <section className="panel grid gap-3 p-6">
          <h2 className="text-2xl font-bold">Platform</h2>
          <p className="text-eveq-muted">Pick the LIVE_STREAM_PLATFORM value for the player embed.</p>
          <div className="grid gap-2">
            {PLATFORMS.map((platform) => (
              <label key={platform} className="flex min-h-12 items-center gap-3 rounded-2xl border border-white/10 px-4">
                <input type="radio" name="platform" checked={draft.platform === platform} onChange={() => update({ platform })} />
                <span>{PLATFORM_LABELS[platform]}</span>
              </label>
            ))}
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="panel grid gap-4 p-6">
          <h2 className="text-2xl font-bold">Channel</h2>
          {draft.platform === "youtube" ? (
            <label className="grid gap-2">
              <span className="text-sm text-eveq-muted">YouTube channel id (UC…)</span>
              <input className="field" value={draft.youtubeChannelId} onChange={(event) => update({ youtubeChannelId: event.target.value })} />
            </label>
          ) : null}
          {draft.platform === "twitch" ? (
            <label className="grid gap-2">
              <span className="text-sm text-eveq-muted">Twitch channel</span>
              <input className="field" value={draft.twitchChannel} onChange={(event) => update({ twitchChannel: event.target.value })} />
            </label>
          ) : null}
          {draft.platform === "kick" ? (
            <label className="grid gap-2">
              <span className="text-sm text-eveq-muted">Kick channel</span>
              <input className="field" value={draft.kickChannel} onChange={(event) => update({ kickChannel: event.target.value })} />
            </label>
          ) : null}
          {draft.platform === "owncast" ? (
            <label className="grid gap-2">
              <span className="text-sm text-eveq-muted">Owncast https URL</span>
              <input className="field" value={draft.owncastUrl} onChange={(event) => update({ owncastUrl: event.target.value })} />
            </label>
          ) : null}
          {draft.platform === "hls" ? (
            <label className="grid gap-2">
              <span className="text-sm text-eveq-muted">HLS https URL</span>
              <input className="field" value={draft.hlsUrl} onChange={(event) => update({ hlsUrl: event.target.value })} />
            </label>
          ) : null}
          <label className="grid gap-2">
            <span className="text-sm text-eveq-muted">Public site URL</span>
            <input className="field" value={draft.brandUrl} onChange={(event) => update({ brandUrl: event.target.value })} placeholder="https://live.example.com" />
          </label>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="panel grid gap-4 p-6">
          <h2 className="text-2xl font-bold">Discord invite</h2>
          <label className="grid gap-2">
            <span className="text-sm text-eveq-muted">Optional invite URL</span>
            <input className="field" value={draft.discordInviteUrl} onChange={(event) => update({ discordInviteUrl: event.target.value })} placeholder="https://discord.gg/example" />
          </label>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="panel grid gap-4 p-6">
          <h2 className="text-2xl font-bold">Screen scene</h2>
          <p className="text-eveq-muted">
            In OBS, create a scene named Screen (or pick another name). Add a Display Capture or Window Capture source. The control panel Screen button cuts to that scene like a third camera.
          </p>
          <label className="grid gap-2">
            <span className="text-sm text-eveq-muted">Screen scene name</span>
            <input className="field" value={draft.screenScene} onChange={(event) => update({ screenScene: event.target.value })} />
          </label>
          <label className="grid gap-2">
            <span className="text-sm text-eveq-muted">Camera scene name</span>
            <input className="field" value={draft.cameraScene} onChange={(event) => update({ cameraScene: event.target.value })} />
          </label>
        </section>
      ) : null}

      {step === 4 ? (
        <section className="panel grid gap-4 p-6">
          <h2 className="text-2xl font-bold">Bridge pairing</h2>
          <p className="text-eveq-muted">Generate secrets in this browser. eveq does not write them to disk. After you copy the env snippet, the values are not shown again.</p>
          <button className="min-h-12 rounded-full bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 px-5 py-3 font-bold shadow-glow" type="button" onClick={ensureSecrets}>
            {secretsReady ? "Secrets generated" : "Generate control token, bridge secret, and pairing code"}
          </button>
          {secretsReady ? (
            <ul className="grid gap-2 text-sm text-eveq-muted">
              <li>Control token: stored for the env file, hidden here.</li>
              <li>Bridge secret: stored for the env file, hidden here.</li>
              <li>
                Pairing code for the computer helper: <span className="font-mono text-eveq-ink">{pairingVisible}</span>
              </li>
            </ul>
          ) : null}
          <label className="grid gap-2">
            <span className="text-sm text-eveq-muted">Go Live countdown seconds</span>
            <input className="field" value={draft.countdownSeconds} onChange={(event) => update({ countdownSeconds: event.target.value })} />
          </label>
        </section>
      ) : null}

      {step === 5 ? (
        <section className="panel grid gap-4 p-6">
          <h2 className="text-2xl font-bold">Copy-ready config</h2>
          <ul className="grid gap-2 text-sm">
            {tests.map((test) => (
              <li key={test.id} className={test.ok ? "text-eveq-ink" : "text-eveq-muted"}>
                {test.ok ? "Pass" : "Check"} · {test.detail}
              </li>
            ))}
          </ul>
          {errors.length ? (
            <ul className="text-sm text-eveq-muted">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          ) : null}
          <label className="grid gap-2">
            <span className="font-mono text-xs uppercase tracking-[.2em] text-eveq-accent">Host env (secrets redacted)</span>
            <textarea className="field min-h-[22rem] font-mono text-sm" readOnly value={redacted} />
          </label>
          <div className="flex flex-wrap gap-3">
            <button className="min-h-12 rounded-full bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 px-5 py-3 font-bold shadow-glow" type="button" onClick={() => void copy("env")}>
              Copy env snippet
            </button>
            <button className="min-h-12 rounded-full border border-eveq-accent/60 px-5 py-3 font-bold" type="button" onClick={() => download("env")}>
              Download env file
            </button>
            <button className="min-h-12 rounded-full border border-eveq-accent/60 px-5 py-3 font-bold" type="button" onClick={() => void copy("bridge")}>
              Copy bridge config
            </button>
            <button className="min-h-12 rounded-full border border-eveq-accent/60 px-5 py-3 font-bold" type="button" onClick={() => download("bridge")}>
              Download bridge config
            </button>
          </div>
          {copied ? <p className="text-sm text-eveq-muted">{copied}</p> : null}
          <p className="text-sm text-eveq-muted">Paste the env into your host, redeploy, then open /setup again. Setup locks once live sessions and the control token are set.</p>
        </section>
      ) : null}

      <div className="flex gap-3">
        <button className="min-h-12 rounded-full border border-white/10 px-5 py-3" type="button" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>
          Back
        </button>
        {step < STEPS.length - 1 ? (
          <button
            className="min-h-12 rounded-full bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 px-5 py-3 font-bold shadow-glow"
            type="button"
            onClick={() => {
              if (step === 4) setPairingVisible("");
              setStep((value) => Math.min(STEPS.length - 1, value + 1));
            }}
          >
            Next
          </button>
        ) : null}
      </div>
    </div>
  );
}
