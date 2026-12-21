import type { MetadataRoute } from 'next';
import { publicSiteUrl } from 'eveq/brand';
import { isLiveSessionsEnabled } from 'eveq/server';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = publicSiteUrl();
  const entries: MetadataRoute.Sitemap = [{ url: base, changeFrequency: 'weekly', priority: 0.6 }];
  if (isLiveSessionsEnabled()) {
    entries.push(
      { url: `${base}/live`, changeFrequency: 'daily', priority: 0.9 },
      { url: `${base}/live/archive`, changeFrequency: 'daily', priority: 0.7 },
      { url: `${base}/live/lessons`, changeFrequency: 'weekly', priority: 0.6 },
    );
  }
  return entries;
}
