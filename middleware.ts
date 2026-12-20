import { NextResponse, type NextRequest } from 'next/server';
import { corsHeaders, frameAncestorsValue } from 'eveq/embed-origins';

function requestOrigin(req: NextRequest): string {
  return req.nextUrl.origin;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const origin = req.headers.get('origin');
  const selfOrigin = requestOrigin(req);

  if (pathname.startsWith('/api/public')) {
    if (req.method === 'OPTIONS') {
      return new NextResponse(null, { status: 204, headers: corsHeaders(origin, selfOrigin) });
    }
    const res = NextResponse.next();
    const headers = corsHeaders(origin, selfOrigin);
    for (const [key, value] of Object.entries(headers)) res.headers.set(key, value);
    return res;
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-pathname', pathname);
  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (pathname.startsWith('/embed')) {
    res.headers.set('Content-Security-Policy', `frame-ancestors ${frameAncestorsValue()}`);
    res.headers.delete('X-Frame-Options');
    return res;
  }

  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|embed.js).*)'],
};
