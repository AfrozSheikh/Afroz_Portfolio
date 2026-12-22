import type { MetadataRoute } from 'next';
import { content } from '@/data/content';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = content.meta.siteUrl.replace(/\/+$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
