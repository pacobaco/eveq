import { publicApiGuard, publicJson, publicOptions } from "@/lib/public-api";
import { readLiveConfig } from "@/lib/live/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(req: Request) {
  return publicOptions(req);
}

export async function GET(req: Request) {
  const blocked = publicApiGuard(req);
  if (blocked) return blocked;
  const config = readLiveConfig();
  return publicJson(req, {
    success: true,
    title: config.title,
    sessionTime: config.sessionTime,
    timeZone: config.timeZone,
    durationMinutes: config.durationMinutes,
    platform: config.platform,
  });
}
