import { content } from '@/data/content';

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildHomeJsonLd() {
  const siteUrl = content.meta.siteUrl.replace(/\/+$/, '');
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;
  const profilePageId = `${siteUrl}/#profilepage`;
  const projectsListId = `${siteUrl}/#projects`;

  const allSkills = content.skills.flatMap((cat) => cat.items.map((i) => i.name));
  const educationNode = content.timeline.find((n) => n.kind === 'education');
  const experienceNode = content.timeline.find((n) => n.kind === 'experience');
  const awards = content.timeline
    .filter(
      (n) =>
        n.kind === 'achievement' &&
        (n.title.toLowerCase().includes('winner') ||
          n.title.toLowerCase().includes('contributor'))
    )
    .map((n) => n.title);
  const certificationNode = content.timeline.find(
    (n) =>
      n.kind === 'achievement' &&
      n.organization.toLowerCase().includes('nptel')
  );

  const person: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId,
    name: content.profile.name,
    givenName: 'Afroz',
    familyName: 'Sheikh',
    url: siteUrl,
    jobTitle: content.profile.role,
    description: content.profile.aboutLines.join(' '),
    email: `mailto:${content.contact.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Chhatrapati Sambhajinagar',
      addressRegion: 'Maharashtra',
      addressCountry: 'IN',
    },
    knowsAbout: allSkills,
    sameAs: content.socials.map((s) => s.url),
  };

  if (content.profile.photoUrl) {
    const absPhoto = content.profile.photoUrl.startsWith('http')
      ? content.profile.photoUrl
      : `${siteUrl}${content.profile.photoUrl.startsWith('/') ? '' : '/'}${content.profile.photoUrl}`;
    person.image = absPhoto;
  }

  if (experienceNode) {
    person.worksFor = {
      '@type': 'Organization',
      name: experienceNode.organization,
    };
  }

  if (educationNode) {
    person.alumniOf = {
      '@type': 'CollegeOrUniversity',
      name: educationNode.organization,
    };
  }

  if (awards.length > 0) {
    person.award = awards;
  }

  if (certificationNode) {
    person.hasCredential = {
      '@type': 'EducationalOccupationalCredential',
      name: `${certificationNode.title} (${certificationNode.organization})`,
      credentialCategory: 'certificate',
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: siteUrl,
        name: content.meta.title,
        description: content.meta.description,
        inLanguage: 'en',
        publisher: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': profilePageId,
        url: siteUrl,
        name: content.meta.title,
        description: content.meta.description,
        inLanguage: 'en',
        dateModified: content.meta.lastUpdated,
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'ItemList',
        '@id': projectsListId,
        name: `${content.profile.name} — Selected Projects`,
        numberOfItems: content.projects.length,
        itemListElement: content.projects.map((project, idx) => {
          const item: Record<string, unknown> = {
            '@type': 'SoftwareSourceCode',
            name: project.name,
            description: project.solution,
            author: { '@id': personId },
            keywords: project.techStack.join(', '),
            programmingLanguage: project.techStack,
          };
          if (project.githubUrl) item.codeRepository = project.githubUrl;
          if (project.liveUrl) item.url = project.liveUrl;
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item,
          };
        }),
      },
    ],
  };
}

export function buildQuickViewJsonLd() {
  const siteUrl = content.meta.siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: content.profile.name,
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Quick View',
            item: `${siteUrl}/quick-view`,
          },
        ],
      },
      {
        '@type': 'WebPage',
        url: `${siteUrl}/quick-view`,
        name: `Quick View — ${content.profile.name}`,
        description: `Concise single-page overview of projects, skills, experience, education, and contact for ${content.profile.name}.`,
        inLanguage: 'en',
        dateModified: content.meta.lastUpdated,
        about: { '@id': `${siteUrl}/#person` },
        isPartOf: { '@id': `${siteUrl}/#website` },
      },
    ],
  };
}
