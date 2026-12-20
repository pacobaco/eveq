import { NextResponse } from 'next/server';
import { authorizeControl } from '@/lib/control-auth';
import { handleFieldStop } from '@/lib/field-control';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** End a mobile field session so the archive job can look up the replay. */
export async function POST(req: Request) {
  const auth = authorizeControl(req);
  if (auth instanceof NextResponse) return auth;
  return handleFieldStop();
}
