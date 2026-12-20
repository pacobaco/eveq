import type { MetadataRoute } from "next";
import { readLiveBrand } from "@/lib/live/brand";
import { isLiveSessionsEnabled } from "@/lib/live/flags";

export default function sitemap(): MetadataRoute.Sitemap {
  const brand = readLiveBrand();
  if (!isLiveSessionsEnabled()) return [];
  return ["/live", "/live/archive", "/live/lessons"].map((path) => ({
    url: new URL(path, brand.url).toString(),
  }));
}
