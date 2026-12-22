export type SkillCategoryId = 'frontend' | 'backend' | 'tools';

export interface SkillItem {
  name: string;
  /** Keywords used to match against project techStack & highlights */
  matchTerms: string[];
  note?: string;
}

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  layerCode: string;
  accent: string;
  description: string;
  items: SkillItem[];
}

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  slug: string;
  indexCode: string;
  name: string;
  shortDescription: string;
  accent: string;
  accentSecondary: string;
  role: string;
  /** Leave empty to hide the Problem block in the case study. */
  problem: string;
  solution: string;
  /** Leave empty to hide the Result block in the case study. */
  result: string;
  techStack: string[];
  highlights: string[];
  /** Leave empty to hide the GitHub link. */
  githubUrl: string;
  /** Leave empty to hide the Live Demo link. */
  liveUrl: string;
  /** Add real screenshots under /public/projects/...; leave empty to hide gallery. */
  screenshots: ProjectScreenshot[];
  featured: boolean;
}

export interface TimelineNode {
  id: string;
  kind: 'experience' | 'education' | 'achievement';
  period: string;
  title: string;
  organization: string;
  location?: string;
  summary: string;
  details: string[];
  link?: {
    label: string;
    url: string;
  };
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  handle: string;
}

export interface PortfolioContent {
  meta: {
    siteUrl: string;
    title: string;
    titleTemplate: string;
    description: string;
    locale: string;
    lastUpdated: string;
    /** Optional Google Search Console verification token (left blank if unused). */
    googleSiteVerification: string;
    keywords: string[];
  };
  profile: {
    name: string;
    firstName: string;
    lastName: string;
    role: string;
    roleDetail: string;
    tagline: string;
    location: string;
    availability: string;
    aboutLines: string[];
    /** Set to '/images/profile.jpg' after placing your real photo in /public/images/profile.jpg */
    photoUrl: string;
    photoAlt: string;
    /** Set to '/resume.pdf' after placing your resume in /public/resume.pdf */
    resumeUrl: string;
    resumeLabel: string;
  };
  contact: {
    email: string;
    ctaLabel: string;
    heading: string;
    subheading: string;
  };
  socials: SocialLink[];
  skills: SkillCategory[];
  projects: ProjectItem[];
  timeline: TimelineNode[];
}

export const content: PortfolioContent = {
  meta: {
    siteUrl: 'https://afroz-sk-portfolio.vercel.app',
    title: 'Afroz Sheikh — Full-Stack Developer (MERN & TypeScript)',
    titleTemplate: '%s | Afroz Sheikh',
    description:
      'Portfolio of Afroz Sheikh, a Full-Stack Developer from Maharashtra, India building scalable web apps with React, Next.js, Node.js, MongoDB, MySQL & TypeScript.',
    locale: 'en_IN',
    lastUpdated: '2026-12-22',
    googleSiteVerification: '',
    keywords: [
      'Afroz Sheikh',
      'Afroz Sheikh portfolio',
      'Full-Stack Developer',
      'Full-Stack Developer India',
      'MERN Stack Developer',
      'React.js Developer',
      'Next.js',
      'Node.js',
      'Express.js',
      'TypeScript',
      'JavaScript',
      'MongoDB',
      'MySQL',
      'PostgreSQL',
      'Tailwind CSS',
      'AWS',
      'Chhatrapati Sambhajinagar',
      'Maharashtra',
      'Software Engineer',
      'Web Developer',
    ],
  },
  profile: {
    name: 'Afroz Sheikh',
    firstName: 'AFROZ',
    lastName: 'SHEIKH',
    role: 'Full-Stack Developer',
    roleDetail: 'MERN & TypeScript',
    tagline:
      'Building scalable full-stack applications using React, Node.js, and MongoDB.',
    location: 'Chhatrapati Sambhajinagar, Maharashtra, India',
    availability: 'Seeking internships and full-time opportunities',
    aboutLines: [
      'I build real-world full-stack applications including SaaS platforms, management systems, and client-focused solutions.',
      'Working across the MERN stack, MySQL, TypeScript, and AWS, I focus on clean architecture, scalable backend systems, and intuitive interfaces.',
      'I enjoy solving practical problems and sharpening my craft through open-source contributions, algorithmic problem solving, and hands-on engineering.',
    ],
    // Leave blank until a real portrait is added to /public/photo.jpg — hidden when empty.
    photoUrl: '',
    photoAlt: 'Portrait of Afroz Sheikh',
    // Leave blank until a real PDF is added to /public/resume.pdf — download button hidden when empty.
    resumeUrl: '',
    resumeLabel: 'Download Resume',
  },
  contact: {
    email: 'afrozsheikh1112@gmail.com',
    ctaLabel: "Let's talk",
    heading: 'Ready to build together',
    subheading:
      'Open to internships, full-time roles, and collaborative full-stack projects. Reach out directly or explore my work across platforms.',
  },
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/AfrozSheikh',
      handle: '@AfrozSheikh',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/afroz-sheikh-404268262/',
      handle: 'afroz-sheikh',
    },
    {
      id: 'leetcode',
      label: 'LeetCode',
      url: 'https://leetcode.com/u/Afroz77/',
      handle: '@Afroz77',
    },
  ],
  skills: [
    {
      id: 'frontend',
      label: 'Frontend',
      layerCode: 'L-02 / UI BUS',
      accent: '#C6FF3D',
      description: 'Interactive interfaces, component architecture, and responsive styling.',
      items: [
        { name: 'React.js', matchTerms: ['react'] },
        { name: 'Next.js', matchTerms: ['next.js', 'next'] },
        { name: 'JavaScript (ES6+)', matchTerms: ['javascript', 'sdk', 'react', 'node'] },
        { name: 'TypeScript', matchTerms: ['typescript'] },
        { name: 'Tailwind CSS', matchTerms: ['tailwind'] },
        { name: 'HTML5 & CSS3', matchTerms: ['html', 'css', 'tailwind'] },
      ],
    },
    {
      id: 'backend',
      label: 'Backend & Data',
      layerCode: 'L-03 / LOGIC CORE',
      accent: '#FF6A2B',
      description: 'REST APIs, authentication systems, and relational or document databases.',
      items: [
        { name: 'Node.js', matchTerms: ['node.js', 'node'] },
        { name: 'Express.js', matchTerms: ['express'] },
        { name: 'REST APIs', matchTerms: ['api', 'express', 'node'] },
        { name: 'JWT Authentication', matchTerms: ['jwt', 'auth'] },
        { name: 'MongoDB', matchTerms: ['mongodb'] },
        { name: 'MySQL', matchTerms: ['mysql'] },
        { name: 'PostgreSQL', matchTerms: ['postgresql', 'postgres'] },
      ],
    },
    {
      id: 'tools',
      label: 'Tools & Core CS',
      layerCode: 'L-04 / INFRA',
      accent: '#4DE1FF',
      description: 'Version control, cloud deployment, and computer science fundamentals.',
      items: [
        { name: 'Git & GitHub', matchTerms: ['git', 'github'] },
        { name: 'AWS (EC2, S3)', matchTerms: ['aws'] },
        { name: 'Vercel', matchTerms: ['vercel'] },
        { name: 'Data Structures & Algorithms', matchTerms: ['dsa', 'algorithm'] },
        { name: 'OOP Concepts', matchTerms: ['oop'] },
        { name: 'Problem Solving', matchTerms: ['monitoring', 'tracking', 'automation'] },
      ],
    },
  ],
  projects: [
    {
      slug: 'web-monitoring',
      indexCode: 'MOD-01',
      name: 'Web Application Monitoring Platform',
      shortDescription:
        'A SaaS platform with a custom JavaScript SDK to monitor errors and performance metrics.',
      accent: '#C6FF3D',
      accentSecondary: '#86B81A',
      role: 'Full-Stack Developer',
      problem: '',
      solution:
        'Built a complete monitoring system consisting of a lightweight custom JavaScript SDK for frontend apps and a dashboard to view logs, performance metrics, alerts, and error insights in real time.',
      result: '',
      techStack: ['React', 'Node.js', 'Express', 'MySQL', 'Tailwind CSS', 'JWT'],
      highlights: [
        'Built custom SDK with performance and error tracking logic.',
        'Implemented user authentication with JWT and an API key system.',
        'Integrated Nodemailer to send critical performance alerts.',
      ],
      githubUrl: 'https://github.com/AfrozSheikh/Web-Monitoring-System-',
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
    {
      slug: 'ice-factory',
      indexCode: 'MOD-02',
      name: 'Ice Factory Management System',
      shortDescription:
        'Internal business automation system for inventory, orders, and delivery tracking.',
      accent: '#FF6A2B',
      accentSecondary: '#C84411',
      role: 'Full-Stack Developer (Client Project)',
      problem: '',
      solution:
        'Developed a full-stack management platform to help an ice factory streamline orders, delivery schedules, and customer inquiries with a secure admin interface.',
      result: '',
      techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
      highlights: [
        'Automated order tracking and customer inquiries.',
        'Created delivery scheduling workflows.',
        'Improved operational efficiency and data handling.',
      ],
      githubUrl: '',
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
    {
      slug: 'studynotion',
      indexCode: 'MOD-03',
      name: 'Study Notion (Ed-Tech Platform)',
      shortDescription:
        'Online learning platform with course creation, purchase, and student dashboard.',
      accent: '#4DE1FF',
      accentSecondary: '#1696B8',
      role: 'Full-Stack Developer',
      problem: '',
      solution:
        'Inspired by Udemy, this platform enables instructors to upload courses and students to enroll, watch videos, and track progress.',
      result: '',
      techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
      highlights: [
        'Implemented secure authentication and role-based access.',
        'Created UI for dashboard, course playback, and content management.',
      ],
      githubUrl: '',
      liveUrl: 'https://studynotion-jade.vercel.app',
      screenshots: [],
      featured: false,
    },
  ],
  timeline: [
    {
      id: 'exp-kodeneurons',
      kind: 'experience',
      period: '2025 — Present',
      title: 'Full-Stack Developer',
      organization: 'Kodeneurons / Freelance',
      location: 'Remote',
      summary:
        'Worked on freelance projects and actively contributed to open-source initiatives under GSSoC.',
      details: [
        'Developed real-world applications and custom solutions.',
        'Implemented backend services and scalable database designs.',
        'Collaborated with mentors and contributors to solve issues and improve features.',
      ],
    },
    {
      id: 'ach-hackathon',
      kind: 'achievement',
      period: 'Hackathon',
      title: 'AI & Security Day Hackathon Winner',
      organization: 'Recognition',
      summary:
        'Built an AI-powered chess game using Firebase and real-time prediction logic.',
      details: [
        'Designed real-time gameplay and prediction workflow using Firebase.',
      ],
    },
    {
      id: 'ach-gssoc',
      kind: 'achievement',
      period: 'Open Source',
      title: 'GSSoC Contributor',
      organization: 'GirlScript Summer of Code',
      summary:
        'Contributed to multiple open-source projects including bug fixes, documentation, and feature improvements.',
      details: [
        'Submitted pull requests spanning bug fixes, docs updates, and feature enhancements.',
      ],
    },
    {
      id: 'ach-leetcode',
      kind: 'achievement',
      period: 'DSA',
      title: 'LeetCode — 230+ Problems Solved',
      organization: 'Algorithmic Practice',
      summary: 'Solved 230+ problems focusing on DSA and algorithms.',
      details: [
        'Consistent practice covering core data structures, recursion, graphs, and dynamic programming.',
      ],
      link: {
        label: 'View LeetCode profile',
        url: 'https://leetcode.com/u/Afroz77/',
      },
    },
    {
      id: 'ach-nptel',
      kind: 'achievement',
      period: 'Jul — Oct 2023',
      title: 'Programming in Java',
      organization: 'NPTEL — IIT Kharagpur',
      summary: 'Completed NPTEL certification in Programming in Java.',
      details: ['Course offered by IIT Kharagpur from July to October 2023.'],
    },
    {
      id: 'edu-btech',
      kind: 'education',
      period: '2022 — 2026',
      title: 'Bachelor of Technology in Computer Science',
      organization: 'CSMSS Chh. Shahu College of Engineering',
      summary: 'CGPA: 7.2/10.',
      details: [
        'Focus on web development, algorithms, backend systems, and problem-solving.',
      ],
    },
  ],
};

/** Helper: return slugs of projects that match a given skill item */
export function getRelatedProjectSlugs(skill: SkillItem): string[] {
  return content.projects
    .filter((project) => {
      const haystack = [
        ...project.techStack,
        project.shortDescription,
        project.solution,
        ...project.highlights,
        project.githubUrl ? 'git github' : '',
        project.liveUrl.includes('vercel') ? 'vercel' : '',
      ]
        .join(' ')
        .toLowerCase();

      return skill.matchTerms.some((term) => haystack.includes(term.toLowerCase()));
    })
    .map((p) => p.slug);
}
