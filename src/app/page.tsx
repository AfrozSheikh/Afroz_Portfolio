import { Experience } from '@/components/Experience';
import { buildHomeJsonLd, serializeJsonLd } from '@/lib/seo';
import { getLiveStats } from '@/lib/stats';

// Re-fetch GitHub / LeetCode numbers once a day
export const revalidate = 86400;

export default async function HomePage() {
  const jsonLd = serializeJsonLd(buildHomeJsonLd());
  const stats = await getLiveStats();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <Experience stats={stats} />
    </>
  );
}
