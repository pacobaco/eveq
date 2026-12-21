import { NextResponse } from 'next/server';
import { authorizeControl } from '@/lib/control-auth';
import { handleFieldStart } from '@/lib/field-control';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Start a mobile field session. Does not contact the bridge or OBS. */
export async function POST(req: Request) {
  const auth = authorizeControl(req);
  if (auth instanceof NextResponse) return auth;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  return handleFieldStart(typeof body?.location === 'string' ? body.location : '');
}
