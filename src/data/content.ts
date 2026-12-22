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

/** Generative artwork drawn for each featured project card (see ProjectVisual). */
export type ProjectVisualKind = 'monitor' | 'map' | 'scan' | 'chat' | 'route' | 'vote';

export interface ProjectItem {
  slug: string;
  indexCode: string;
  name: string;
  shortDescription: string;
  accent: string;
  accentSecondary: string;
  role: string;
  year: string;
  category: string;
  visual: ProjectVisualKind;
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

export interface ArchiveItem {
  name: string;
  year: string;
  kind: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
}

export interface StackLayer {
  id: string;
  code: string;
  label: string;
  title: string;
  description: string;
  skills: string[];
  /** Fake request log printed when the packet reaches this layer */
  log: string;
  latency: number;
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
    shortLocation: string;
    timezone: string;
    availability: string;
    aboutLines: string[];
    /** Big scroll-revealed statement in the About section. Wrap words in *stars* to accent them. */
    manifesto: string;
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
  stack: StackLayer[];
  projects: ProjectItem[];
  archive: ArchiveItem[];
  timeline: TimelineNode[];
}

const GH = 'https://github.com/AfrozSheikh';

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
    shortLocation: 'Chh. Sambhajinagar, IN',
    timezone: 'Asia/Kolkata',
    availability: 'Seeking internships and full-time opportunities',
    aboutLines: [
      'I build real-world full-stack applications including SaaS platforms, management systems, and client-focused solutions.',
      'Working across the MERN stack, MySQL, TypeScript, and AWS, I focus on clean architecture, scalable backend systems, and intuitive interfaces.',
      'I enjoy solving practical problems and sharpening my craft through open-source contributions, algorithmic problem solving, and hands-on engineering.',
    ],
    manifesto:
      "I'm Afroz — a full-stack developer who turns messy, real-world problems into *fast, scalable products.* From an SDK that watches over web apps to an AI that proctors exams, I build *the whole thing* — the interface, the API, the database, and the cloud it runs on.",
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
      url: GH,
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
      accent: '#FF5B23',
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
      accent: '#8C6CFF',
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
      accent: '#3DF5C8',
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
  stack: [
    {
      id: 'client',
      code: '01',
      label: 'Client',
      title: 'Pixels that respond',
      description: 'Interfaces that load fast, feel tactile and work on every screen size.',
      skills: ['React.js', 'Next.js', 'TypeScript', 'JavaScript (ES6+)', 'Tailwind CSS', 'Redux', 'Zustand', 'Vite'],
      log: 'GET /afroz  → client.render()',
      latency: 4,
    },
    {
      id: 'api',
      code: '02',
      label: 'API',
      title: 'Contracts & security',
      description: 'Clean REST contracts, role-based access and auth that holds up.',
      skills: ['REST APIs', 'Express.js', 'JWT Auth', 'RBAC', 'Razorpay', 'Nodemailer'],
      log: 'POST /api/auth → jwt.verify() ✓',
      latency: 9,
    },
    {
      id: 'logic',
      code: '03',
      label: 'Logic',
      title: 'Where the work happens',
      description: 'Business rules, background jobs and the algorithms behind them.',
      skills: ['Node.js', 'Java', 'Python', 'Flask', 'PHP', 'DSA'],
      log: 'node.handle(req) → ok',
      latency: 12,
    },
    {
      id: 'data',
      code: '04',
      label: 'Data',
      title: 'Memory that scales',
      description: 'Schemas, indexes and queries designed for the shape of real data.',
      skills: ['MongoDB', 'MySQL', 'PostgreSQL', 'Prisma', 'Mongoose', 'GeoJSON', 'GridFS'],
      log: 'db.find({ scalable: true })',
      latency: 18,
    },
    {
      id: 'ai',
      code: '05',
      label: 'AI',
      title: 'A little intelligence',
      description: 'Models wired into products — itineraries, proctoring, face ID.',
      skills: ['Gemini API', 'MediaPipe', 'DeepFace', 'Machine Learning', 'Jupyter'],
      log: 'gemini.generate(prompt) ✦',
      latency: 64,
    },
    {
      id: 'cloud',
      code: '06',
      label: 'Cloud',
      title: 'Shipped, not stashed',
      description: 'From git push to a live URL, with the logs to prove it.',
      skills: ['AWS EC2', 'AWS S3', 'Vercel', 'Git & GitHub', 'Postman'],
      log: 'deploy --prod → aws:ec2 ✓',
      latency: 35,
    },
  ],
  projects: [
    {
      slug: 'web-monitoring',
      indexCode: 'MOD-01',
      name: 'Web Application Monitoring Platform',
      shortDescription:
        'A SaaS platform with a custom 5KB JavaScript SDK that tracks errors and Core Web Vitals in real time.',
      accent: '#FF5B23',
      accentSecondary: '#FFB23D',
      role: 'Full-Stack Developer',
      year: '2025',
      category: 'SaaS · Developer tools',
      visual: 'monitor',
      problem:
        'Small teams ship web apps blind — errors happen in users’ browsers and slow pages go unnoticed until someone complains.',
      solution:
        'Built a complete monitoring system: a lightweight, zero-dependency JavaScript SDK that drops into any frontend, plus a dashboard to explore logs, performance metrics, alerts and error insights in real time.',
      result:
        'Plug-and-play integration in a few lines of code, with sampling for high-traffic sites and RESTful APIs for custom integrations.',
      techStack: ['React', 'Node.js', 'Express', 'MySQL', 'Tailwind CSS', 'JWT', 'Nodemailer'],
      highlights: [
        'Custom SDK (~5KB, async) capturing JS errors, unhandled promise rejections and stack traces.',
        'Tracks page load time and Core Web Vitals — FCP, LCP and TTFB — with interactive charts.',
        'JWT authentication with a per-project API key system.',
        'Custom alert thresholds with email notifications via Nodemailer.',
      ],
      githubUrl: `${GH}/Web-Application-Monitoring-System-`,
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
    {
      slug: 'shopnear',
      indexCode: 'MOD-02',
      name: 'ShopNear — Local Commerce',
      shortDescription:
        'Find products in shops around you, with live inventory, geo search and optional delivery.',
      accent: '#3DF5C8',
      accentSecondary: '#1FA88A',
      role: 'Full-Stack Developer',
      year: '2026',
      category: 'Marketplace · Geo',
      visual: 'map',
      problem:
        'Local shops have the stock, but customers can’t see it — so they default to big e-commerce.',
      solution:
        'A MERN platform where customers search products by location, see real-time inventory and choose delivery or a shop visit, while owners run a digital storefront and admins verify shops.',
      result: '',
      techStack: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Razorpay', 'Tailwind CSS'],
      highlights: [
        'Location-based product search powered by MongoDB GeoJSON indexes.',
        'Three roles — customer, shop owner and admin — with a shop verification workflow.',
        'Razorpay payments, order tracking and per-shop delivery toggles.',
        'Structured service/controller architecture with Winston logging.',
      ],
      githubUrl: `${GH}/ShopNear-old-V`,
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
    {
      slug: 'ai-proctoring',
      indexCode: 'MOD-03',
      name: 'AI Exam Proctoring System',
      shortDescription:
        'Online exams watched over by computer vision — detects absent faces, extra faces and wandering eyes.',
      accent: '#8C6CFF',
      accentSecondary: '#5B3CE0',
      role: 'Full-Stack & CV Developer',
      year: '2026',
      category: 'AI · Computer vision',
      visual: 'scan',
      problem:
        'Remote exams are easy to game when nobody is watching the camera.',
      solution:
        'A Flask examination platform with MCQ exams for students and a proctoring layer that analyses the webcam feed live, warns the student and logs every violation for the admin.',
      result: '',
      techStack: ['Python', 'Flask', 'MongoDB', 'MediaPipe', 'JavaScript'],
      highlights: [
        'Face detection with MediaPipe, including multiple-face and face-absence tracking.',
        'Head-pose estimation to flag “looking away” behaviour.',
        'Real-time warnings plus automatic snapshot capture on violations.',
        'Admin reports with violation logs, snapshots and answer breakdowns.',
      ],
      githubUrl: `${GH}/exam-proctoring-system-`,
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
    {
      slug: 'connectera',
      indexCode: 'MOD-04',
      name: 'ConnectEra',
      shortDescription:
        'Real-time chat and video-calling for language exchange — with reactions, screen sharing and 32 themes.',
      accent: '#FF4FA3',
      accentSecondary: '#B81F6B',
      role: 'Full-Stack Developer',
      year: '2025',
      category: 'Real-time · Social',
      visual: 'chat',
      problem: '',
      solution:
        'A full-stack chat and video platform that pairs language learners, with real-time messaging, 1-on-1 and group calls, and a polished, themeable UI.',
      result: '',
      techStack: ['React', 'Express', 'MongoDB', 'Stream', 'TanStack Query', 'Zustand', 'Tailwind CSS'],
      highlights: [
        'Real-time messaging with typing indicators and reactions.',
        '1-on-1 and group video calls with screen sharing and recording.',
        'JWT authentication, protected routes and global state with Zustand.',
        '32 unique UI themes and end-to-end error handling.',
      ],
      githubUrl: `${GH}/ConnectEra`,
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
    {
      slug: 'ai-travel-planner',
      indexCode: 'MOD-05',
      name: 'AI Travel Planner',
      shortDescription:
        'Gemini-generated day-by-day itineraries with live weather, budget warnings and PDF export.',
      accent: '#FFC53D',
      accentSecondary: '#D98A00',
      role: 'Full-Stack Developer',
      year: '2026',
      category: 'AI · Travel',
      visual: 'route',
      problem: '',
      solution:
        'A Flask + MongoDB travel guide where Gemini AI plans the trip — costs, food and hotels per day — while the app layers in weather, seasonal alerts and recommendations.',
      result: '',
      techStack: ['Python', 'Flask', 'MongoDB', 'GridFS', 'Gemini AI', 'OpenWeatherMap', 'Tailwind CSS'],
      highlights: [
        'Day-wise itineraries generated with Google Gemini, downloadable as PDF (ReportLab).',
        'Real-time weather via OpenWeatherMap with travel advice and seasonal alerts.',
        'Budget warnings when the AI’s estimate exceeds the user’s budget.',
        'Admin analytics: most-searched destinations, budget trends and popular tags.',
      ],
      githubUrl: `${GH}/AI-Travel-Planner`,
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
    {
      slug: 'face-id-voting',
      indexCode: 'MOD-06',
      name: 'Face-ID Online Voting',
      shortDescription:
        'District-based online elections where every voter is verified by face recognition — one face, one vote.',
      accent: '#4DA3FF',
      accentSecondary: '#1F5FD1',
      role: 'Full-Stack Developer',
      year: '2025',
      category: 'Security · Civic tech',
      visual: 'vote',
      problem: '',
      solution:
        'A React + Flask voting system that verifies voter identity with DeepFace before a ballot is cast, with admin-approved sign-ups and district-scoped elections.',
      result: '',
      techStack: ['React', 'Vite', 'Flask', 'MongoDB', 'DeepFace', 'JWT'],
      highlights: [
        'Face ID verification with DeepFace via the browser Webcam API.',
        'Admin approval for voters and a full election management panel.',
        'Voters only see elections in their own district.',
        'Unique-vote guarantees and live results with winner declaration.',
      ],
      githubUrl: `${GH}/Face-Recognition-based-Voting-System`,
      liveUrl: '',
      screenshots: [],
      featured: true,
    },
  ],
  archive: [
    {
      name: 'College Event Hub',
      year: '2025',
      kind: 'Live product',
      description:
        'Event platform for colleges with Admin / Faculty / Student roles, QR fee uploads, custom feedback forms, email notifications and reports.',
      techStack: ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
      githubUrl: `${GH}/College-Event-Aggregator`,
      liveUrl: 'https://college-event-aggregator.vercel.app',
    },
    {
      name: 'StudyNotion',
      year: '2025',
      kind: 'Ed-tech',
      description:
        'Udemy-style learning platform: instructors publish courses, students enroll, stream lessons and track progress.',
      techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
      githubUrl: `${GH}/StudyNotion---Edtech-Project`,
      liveUrl: 'https://study-notion-edtech-project-theta.vercel.app',
    },
    {
      name: 'Ice Factory Management',
      year: '2025',
      kind: 'Client project',
      description:
        'Internal automation for an ice factory — orders, delivery scheduling, inventory and customer inquiries behind a secure admin.',
      techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
      githubUrl: '',
      liveUrl: '',
    },
    {
      name: 'AI Chess',
      year: '2025',
      kind: 'Hackathon winner',
      description:
        'AI-powered chess with real-time prediction logic — the build that won the AI & Security Day hackathon.',
      techStack: ['Next.js', 'TypeScript', 'Firebase'],
      githubUrl: `${GH}/TFUG-Hackthon--Chess-`,
      liveUrl: '',
    },
    {
      name: 'JobVista',
      year: '2025',
      kind: 'Job portal',
      description:
        'MERN job portal with separate recruiter and student views, filters, applications and resume uploads.',
      techStack: ['React', 'Redux', 'Node.js', 'Cloudinary'],
      githubUrl: `${GH}/Job-Portal-`,
      liveUrl: '',
    },
    {
      name: 'Farmer Advisory Chatbot',
      year: '2025',
      kind: 'AI assistant',
      description:
        'Farming advice from Gemini AI, with accounts and conversations saved in threads.',
      techStack: ['Python', 'Flask', 'Gemini AI'],
      githubUrl: `${GH}/Farmer_advisory_chatbot`,
      liveUrl: '',
    },
    {
      name: 'URL Shortener',
      year: '2025',
      kind: 'Utility',
      description:
        'Turns long URLs into short codes, redirects instantly and counts every click.',
      techStack: ['React', 'Node.js', 'MongoDB'],
      githubUrl: `${GH}/Url-Shortner`,
      liveUrl: '',
    },
    {
      name: 'Kodeneurons Meet',
      year: '2025',
      kind: 'Video meetings',
      description: 'Browser video meetings for the Kodeneurons team, built on Jitsi Meet.',
      techStack: ['JavaScript', 'Jitsi'],
      githubUrl: `${GH}/Meeting-kodeneurons`,
      liveUrl: '',
    },
    {
      name: 'College Management System',
      year: '2025',
      kind: 'ERP',
      description:
        'Three portals — student, faculty, admin — for marks, materials, notices and timetables.',
      techStack: ['React', 'Redux', 'Node.js', 'MongoDB'],
      githubUrl: `${GH}/College-Management-system`,
      liveUrl: '',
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
    {
      id: 'ach-hackathon',
      kind: 'achievement',
      period: '2025',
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
      period: '2025',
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
      period: 'Ongoing',
      title: 'LeetCode — 235+ Problems Solved',
      organization: 'Algorithmic Practice',
      summary: 'Solved 235+ problems focusing on DSA and algorithms.',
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
