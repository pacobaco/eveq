import { NextResponse } from 'next/server';
import {
  discordChatConfigured,
  isLiveSessionsEnabled,
  isSessionLive,
  readLiveConfig,
  streamConfigured,
} from 'eveq/server';
import { readBrand } from 'eveq/brand';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Read-only public status. CORS is applied in middleware from the embed allowlist. */
export async function GET() {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: 'Not found.' }, { status: 404 });
  }
  const config = readLiveConfig();
  const brand = readBrand();
  const live = isSessionLive(config);
  return NextResponse.json({
    success: true,
    enabled: true,
    live,
    brand: brand.name,
    title: config.title,
    streamConfigured: streamConfigured(config),
    chatConfigured: discordChatConfigured(config),
    platform: config.platform,
  });
}
