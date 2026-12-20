import { NextResponse } from 'next/server';
import { isSetupLocked, readLiveConfig, readSetupStatus, streamConfigured } from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Connection tests against host env. Closed after setup locks only for writes; reads stay boolean. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = typeof body?.kind === 'string' ? body.kind : '';
  const status = readSetupStatus();
  const config = readLiveConfig();

  if (kind === 'platform') {
    return NextResponse.json({
      ok: streamConfigured(config),
      detail: streamConfigured(config) ? `${config.platform} is configured on this host.` : `${config.platform} is not configured yet.`,
    });
  }
  if (kind === 'discord') {
    const invite = config.discordInviteUrl;
    if (!invite) return NextResponse.json({ ok: true, detail: 'Discord invite is unset. Chat will show no join card.' });
    try {
      const url = new URL(invite);
      const ok = url.protocol === 'https:' && (url.hostname === 'discord.gg' || url.hostname.endsWith('discord.com'));
      return NextResponse.json({ ok, detail: ok ? 'Discord invite URL is set.' : 'Discord invite URL is not a Discord https link.' });
    } catch {
      return NextResponse.json({ ok: false, detail: 'Discord invite URL is invalid.' });
    }
  }
  if (kind === 'bridge') {
    return NextResponse.json({
      ok: status.bridgeSecretSet,
      detail: status.bridgeSecretSet ? 'Bridge secret is set on this host.' : 'Bridge secret is unset. /api/live/bridge stays closed.',
    });
  }
  if (kind === 'control') {
    return NextResponse.json({
      ok: status.controlTokenSet,
      detail: status.controlTokenSet ? 'Control token is set on this host.' : 'Control token is unset. /control stays closed.',
    });
  }
  if (kind === 'pairing') {
    return NextResponse.json({
      ok: status.pairingCodeSet,
      detail: status.pairingCodeSet ? 'Pairing code is set on this host.' : 'Pairing code is unset. Helper pairing stays closed.',
    });
  }

  return NextResponse.json({ ok: false, error: 'Unknown test.', locked: isSetupLocked() }, { status: 400 });
}
