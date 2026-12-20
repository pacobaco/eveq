import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as statusGet } from "@/app/api/public/status/route";
import { GET as archiveListGet } from "@/app/api/public/archive/route";
import { embedAllowedOrigins, frameAncestorsCsp, originAllowed } from "@/lib/live/embed-policy";
import { readLiveBrand } from "@/lib/live/brand";

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("LIVE_SESSIONS_ENABLED", "");
  vi.stubEnv("LIVE_EMBED_ALLOWED_ORIGINS", "");
  vi.stubEnv("LIVE_BRAND_NAME", "");
  vi.stubEnv("LIVE_BRAND_URL", "");
  vi.stubEnv("LIVE_THEME", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("embed allowlist", () => {
  it("defaults to same origin only", () => {
    expect(embedAllowedOrigins({})).toEqual([]);
    expect(frameAncestorsCsp({})).toBe("'self'");
    const req = new Request("https://live.example.com/api/public/status");
    expect(originAllowed("https://live.example.com", req, {})).toBe(true);
    expect(originAllowed("https://www.johnnybabylon.com", req, {})).toBe(false);
  });

  it("allows listed host origins", () => {
    const env = { LIVE_EMBED_ALLOWED_ORIGINS: "https://www.johnnybabylon.com, https://johnnybabylon.com" };
    expect(embedAllowedOrigins(env)).toEqual(["https://www.johnnybabylon.com", "https://johnnybabylon.com"]);
    const req = new Request("https://live.example.com/embed/player");
    expect(originAllowed("https://www.johnnybabylon.com", req, env)).toBe(true);
  });
});

describe("brand isolation", () => {
  it("defaults to the Johnny Babylon brand and accepts overrides", () => {
    expect(readLiveBrand({}).name).toBe("Johnny Babylon");
    expect(readLiveBrand({}).theme.gold).toBe("#e4c98a");
    expect(readLiveBrand({ LIVE_BRAND_NAME: "Other Artist", LIVE_BRAND_URL: "https://other.example" }).name).toBe("Other Artist");
    expect(readLiveBrand({ LIVE_BRAND_URL: "https://other.example" }).lessonBookingUrl).toBe("https://other.example/lessons");
  });
});

describe("public JSON API", () => {
  it("returns 404 while live sessions are off", async () => {
    const response = await statusGet(new Request("http://localhost/api/public/status"));
    expect(response.status).toBe(404);
  });

  it("rejects a disallowed browser origin", async () => {
    vi.stubEnv("LIVE_SESSIONS_ENABLED", "true");
    const response = await statusGet(
      new Request("http://localhost/api/public/status", { headers: { origin: "https://evil.example" } }),
    );
    expect(response.status).toBe(403);
  });

  it("returns schedule status for an allowed origin", async () => {
    vi.stubEnv("LIVE_SESSIONS_ENABLED", "true");
    vi.stubEnv("LIVE_EMBED_ALLOWED_ORIGINS", "https://www.johnnybabylon.com");
    const response = await statusGet(
      new Request("http://localhost/api/public/status", { headers: { origin: "https://www.johnnybabylon.com" } }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("https://www.johnnybabylon.com");
    const payload = (await response.json()) as { success: boolean; enabled: boolean };
    expect(payload).toMatchObject({ success: true, enabled: true });
  });

  it("lists archive sessions without chat transcripts", async () => {
    vi.stubEnv("LIVE_SESSIONS_ENABLED", "true");
    const response = await archiveListGet(new Request("http://localhost/api/public/archive"));
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { sessions: Array<Record<string, unknown>> };
    expect(Array.isArray(payload.sessions)).toBe(true);
    for (const session of payload.sessions) {
      expect(session).not.toHaveProperty("chat");
    }
  });
});
