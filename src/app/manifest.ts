import type { MetadataRoute } from 'next';
import { content } from '@/data/content';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: content.meta.title,
    short_name: content.profile.name,
    description: content.meta.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#07060B',
    theme_color: '#07060B',
    lang: 'en',
    categories: ['portfolio', 'technology', 'development'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
