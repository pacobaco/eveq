import { NextResponse } from 'next/server';
import { readSetupStatus } from 'eveq/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Public setup flags. Never returns secret values. */
export async function GET() {
  return NextResponse.json({ ok: true, ...readSetupStatus() });
}
