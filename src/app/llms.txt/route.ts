import { content } from '@/data/content';

export const dynamic = 'force-static';

export function GET() {
  const siteUrl = content.meta.siteUrl.replace(/\/+$/, '');
  const lines = [
    `# ${content.profile.name}`,
    '',
    `> ${content.profile.role} (${content.profile.roleDetail}) — ${content.profile.location}`,
    '',
    content.profile.tagline,
    '',
    ...content.profile.aboutLines,
    '',
    `Availability: ${content.profile.availability}`,
    '',
    '## Key Pages',
    `- [Full Interactive Portfolio](${siteUrl}/): Scroll-driven WebGL particle portfolio — projects, stack, journey and live GitHub/LeetCode stats.`,
    `- [Quick View Resume Summary](${siteUrl}/quick-view): Plain, fast single-page overview of projects, skills, experience, education, and contact.`,
    '',
    '## Skills',
    ...content.skills.map(
      (cat) => `- **${cat.label}**: ${cat.items.map((i) => i.name).join(', ')}`
    ),
    '',
    '## Selected Projects',
    ...content.projects.flatMap((p) => {
      const links = [
        p.liveUrl ? `Live: ${p.liveUrl}` : '',
        p.githubUrl ? `GitHub: ${p.githubUrl}` : '',
      ].filter(Boolean);
      return [
        `### ${p.name}`,
        `- Role: ${p.role}`,
        `- Summary: ${p.solution}`,
        `- Tech Stack: ${p.techStack.join(', ')}`,
        ...(links.length ? [`- Links: ${links.join(' | ')}`] : []),
        '',
      ];
    }),
    '## Experience, Recognition & Education',
    ...content.timeline.map(
      (n) => `- **${n.title}** — ${n.organization} (${n.period}): ${n.summary}`
    ),
    '',
    '## Contact & Profiles',
    `- Email: ${content.contact.email}`,
    ...content.socials.map((s) => `- ${s.label}: ${s.url}`),
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
