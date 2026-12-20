import { publicApiGuard, publicJson, publicOptions } from "@/lib/public-api";
import { readLiveBrand } from "@/lib/live/brand";
import { discordChatConfigured, readLiveConfig, streamConfigured } from "@/lib/live/config";
import { isSessionLive, nextSessionStart, todayWindow } from "@/lib/live/schedule";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(req: Request) {
  return publicOptions(req);
}

export async function GET(req: Request) {
  const blocked = publicApiGuard(req);
  if (blocked) return blocked;
  const brand = readLiveBrand();
  const config = readLiveConfig();
  const now = new Date();
  return publicJson(req, {
    success: true,
    enabled: true,
    live: isSessionLive(config, now),
    sessionId: todayWindow(config, now).id,
    nextStart: nextSessionStart(config, now).toISOString(),
    platform: config.platform,
    title: config.title,
    brand: brand.name,
    streamConfigured: streamConfigured(config),
    chatConfigured: discordChatConfigured(config),
  });
}
