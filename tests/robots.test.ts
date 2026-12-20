import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { readLiveBrand } from "@/lib/live/brand";

describe("public robots.txt", () => {
  it("disallows api, overlays, admin, and embeds, and points at the brand sitemap", () => {
    const result = robots();
    expect(result.rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/live/overlay", "/live/admin", "/embed/"],
    });
    expect(result.sitemap).toBe(new URL("/sitemap.xml", readLiveBrand().url).toString());
    expect(JSON.stringify(result)).not.toContain("vercel.app");
  });
});
