import type { MetadataRoute } from 'next';
import { content } from '@/data/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = content.meta.siteUrl.replace(/\/+$/, '');
  const lastModified = new Date(content.meta.lastUpdated);

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 1.0,
      images: [`${siteUrl}/opengraph-image`],
    },
    {
      url: `${siteUrl}/quick-view`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
  ];
}
