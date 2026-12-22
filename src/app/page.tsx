import { PortfolioExperience } from '@/components/PortfolioExperience';
import { buildHomeJsonLd, serializeJsonLd } from '@/lib/seo';

export default function HomePage() {
  const jsonLd = serializeJsonLd(buildHomeJsonLd());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <PortfolioExperience />
    </>
  );
}
