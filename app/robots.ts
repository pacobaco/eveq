import type { MetadataRoute } from 'next';
import { publicSiteUrl } from 'eveq/brand';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/live/overlay', '/live/admin', '/embed/', '/control', '/setup'],
    },
    sitemap: new URL('/sitemap.xml', publicSiteUrl()).toString(),
  };
}
