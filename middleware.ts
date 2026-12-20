import { NextResponse, type NextRequest } from "next/server";
import { embedAllowedOrigins, frameAncestorsCsp } from "@/lib/live/embed-policy";
import { isEmbedPath } from "@/lib/live/overlay-path";

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:css|js|mjs|map|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf)$).*)"],
};

function applyEmbedHeaders(request: NextRequest, response: NextResponse) {
  const ancestors = frameAncestorsCsp();
  response.headers.set("Content-Security-Policy", `frame-ancestors ${ancestors}`);
  response.headers.delete("X-Frame-Options");

  const origin = request.headers.get("origin");
  if (origin) {
    const self = request.nextUrl.origin;
    if (origin === self || embedAllowedOrigins().includes(origin)) {
      response.headers.set("Access-Control-Allow-Origin", origin);
      response.headers.set("Vary", "Origin");
    }
  }
  return response;
}

export function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-live-pathname", request.nextUrl.pathname);

  if (request.method === "OPTIONS" && request.nextUrl.pathname.startsWith("/api/public/")) {
    const response = new NextResponse(null, { status: 204 });
    return applyEmbedHeaders(request, response);
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (isEmbedPath(request.nextUrl.pathname) || request.nextUrl.pathname.startsWith("/api/public/")) {
    return applyEmbedHeaders(request, response);
  }

  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Content-Security-Policy", "frame-ancestors 'none'");
  return response;
}
