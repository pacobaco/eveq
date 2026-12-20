import { publicApiGuard, publicJson, publicOptions } from "@/lib/public-api";
import { listLiveSessions } from "@/lib/live/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(req: Request) {
  return publicOptions(req);
}

export async function GET(req: Request) {
  const blocked = publicApiGuard(req);
  if (blocked) return blocked;
  const sessions = await listLiveSessions().catch(() => []);
  return publicJson(req, {
    success: true,
    sessions: sessions.map((session) => ({
      id: session.id,
      date: session.date,
      title: session.title,
      vodUrl: session.vodUrl,
      durationMinutes: session.durationMinutes,
      platform: session.platform,
      chatCount: session.chat.length,
    })),
  });
}
