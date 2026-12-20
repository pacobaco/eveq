import type { MetadataRoute } from "next";
import { readLiveBrand } from "@/lib/live/brand";

export default function robots(): MetadataRoute.Robots {
  const brand = readLiveBrand();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/live/overlay", "/live/admin", "/embed/"],
    },
    sitemap: new URL("/sitemap.xml", brand.url).toString(),
  };
}
