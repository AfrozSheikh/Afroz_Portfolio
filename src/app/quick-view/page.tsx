import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { content } from '@/data/content';
import { QuickViewActions } from '@/components/QuickViewActions';
import { buildQuickViewJsonLd, serializeJsonLd } from '@/lib/seo';

const quickViewTitle = 'Quick View';
const quickViewDescription = `Concise single-page overview of projects, skills, experience, education, and contact for ${content.profile.name}, Full-Stack Developer.`;

export const metadata: Metadata = {
  title: quickViewTitle,
  description: quickViewDescription,
  alternates: {
    canonical: '/quick-view',
  },
  openGraph: {
    type: 'website',
    url: '/quick-view',
    title: `${quickViewTitle} — ${content.profile.name}`,
    description: quickViewDescription,
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: `${content.profile.name} — Quick View`,
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${quickViewTitle} — ${content.profile.name}`,
    description: quickViewDescription,
    images: ['/opengraph-image'],
  },
};

export default function QuickViewPage() {
  const jsonLd = serializeJsonLd(buildQuickViewJsonLd());

  return (
    <div className="min-h-screen bg-bg text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <div className="blueprint-grid pointer-events-none fixed inset-0 opacity-35" />

      <div className="relative z-10 mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
        {/* Back link */}
        <div className="no-print mb-10 flex items-center justify-between gap-4 border-b border-ink/10 pb-5">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted transition hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to the full experience</span>
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
            Quick View
          </span>
        </div>

        {/* Summary Header */}
        <header className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {content.profile.role} — {content.profile.roleDetail}
          </p>
          <h1 className="font-display text-6xl uppercase leading-[0.92] tracking-tight text-ink sm:text-8xl">
            {content.profile.name}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {content.profile.tagline}
          </p>
          <p className="font-mono text-xs text-muted">
            {content.profile.location} • {content.profile.availability}
          </p>
          <div className="pt-3">
            <QuickViewActions />
          </div>
        </header>

        {/* Projects */}
        <section className="mt-14 border-t border-ink/10 pt-10" aria-labelledby="qv-projects">
          <h2
            id="qv-projects"
            className="mb-6 font-mono text-xs uppercase tracking-[0.22em] text-accent"
          >
            Selected Projects
          </h2>
          <div className="space-y-6">
            {content.projects.map((p) => (
              <article
                key={p.slug}
                className="rounded-2xl border border-ink/12 bg-surface/80 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
                      <span style={{ color: p.accent }}>{p.indexCode}</span>
                      <span className="text-muted">• {p.role}</span>
                    </div>
                    <h3 className="mt-1 font-display text-3xl uppercase tracking-wide text-ink">
                      {p.name}
                    </h3>
                  </div>
                  <div className="flex gap-2">
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-ink/15 px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition hover:border-accent hover:text-accent"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>Code</span>
                      </a>
                    )}
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-ink/15 px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition hover:border-accent hover:text-accent"
                      >
                        <span>Live</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-base text-ink/90">{p.solution}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted">
                  {p.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-ink/12 bg-bg/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/85"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="mt-14 border-t border-ink/10 pt-10" aria-labelledby="qv-skills">
          <h2
            id="qv-skills"
            className="mb-6 font-mono text-xs uppercase tracking-[0.22em] text-secondary"
          >
            Skills
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {content.skills.map((cat) => (
              <div key={cat.id} className="rounded-2xl border border-ink/10 bg-surface/65 p-5">
                <h3 className="font-display text-2xl uppercase text-ink">{cat.label}</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-muted">
                  {cat.items.map((item) => (
                    <li key={item.name}>{item.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Experience, Achievements & Education */}
        <section className="mt-14 border-t border-ink/10 pt-10" aria-labelledby="qv-path">
          <h2
            id="qv-path"
            className="mb-6 font-mono text-xs uppercase tracking-[0.22em] text-cyan"
          >
            Experience, Recognition &amp; Education
          </h2>
          <div className="space-y-4">
            {content.timeline.map((node) => (
              <div
                key={node.id}
                className="flex flex-col justify-between gap-2 rounded-2xl border border-ink/10 bg-surface/65 p-5 sm:flex-row sm:items-start"
              >
                <div>
                  <h3 className="font-display text-2xl uppercase tracking-wide text-ink">
                    {node.title}
                  </h3>
                  <div className="text-sm text-muted">
                    {node.organization}
                    {node.location ? ` • ${node.location}` : ''}
                  </div>
                  <p className="mt-2 text-sm text-ink/85">{node.summary}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {node.period}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Direct Contact */}
        <section className="mt-14 border-t border-ink/10 pt-10" aria-labelledby="qv-contact">
          <h2
            id="qv-contact"
            className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-accent"
          >
            Contact &amp; Links
          </h2>
          <p className="text-base text-ink">{content.contact.email}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {content.socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-ink/15 px-4 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-accent hover:text-accent"
              >
                <span>{s.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
