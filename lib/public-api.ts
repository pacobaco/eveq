import { NextResponse } from "next/server";
import { corsHeaders, originAllowed } from "@/lib/live/embed-policy";
import { isLiveSessionsEnabled } from "@/lib/live/flags";

export function publicApiGuard(req: Request): NextResponse | null {
  if (!isLiveSessionsEnabled()) {
    return NextResponse.json({ success: false, error: "Not found." }, { status: 404, headers: corsHeaders(req) });
  }
  const origin = req.headers.get("origin")?.trim() || "";
  if (origin && !originAllowed(origin, req)) {
    return NextResponse.json({ success: false, error: "Origin not allowed." }, { status: 403, headers: { Vary: "Origin" } });
  }
  return null;
}

export function publicJson(req: Request, body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      ...corsHeaders(req),
      "Cache-Control": "public, max-age=15",
    },
  });
}

export function publicOptions(req: Request) {
  const origin = req.headers.get("origin")?.trim() || "";
  if (origin && !originAllowed(origin, req)) {
    return new NextResponse(null, { status: 403, headers: { Vary: "Origin" } });
  }
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}
