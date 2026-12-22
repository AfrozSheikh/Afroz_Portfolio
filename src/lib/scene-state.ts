import type { SkillCategoryId } from '@/data/content';

export type SectionId =
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'contact';

export const SECTION_ORDER: SectionId[] = [
  'hero',
  'about',
  'skills',
  'projects',
  'experience',
  'contact',
];

export const SECTION_META: Record<
  SectionId,
  { index: string; label: string; layer: string }
> = {
  hero: { index: '01', label: 'Core', layer: 'Assembled Unit' },
  about: { index: '02', label: 'About', layer: 'Outer Shell Open' },
  skills: { index: '03', label: 'Skills', layer: 'Orbital Bus' },
  projects: { index: '04', label: 'Projects', layer: 'Cartridge Bay' },
  experience: { index: '05', label: 'Path', layer: 'Circuit Spine' },
  contact: { index: '06', label: 'Contact', layer: 'Reassembled' },
};

/**
 * Shared mutable ref state read directly inside R3F useFrame at 60fps
 * to avoid React re-renders during scroll choreography.
 */
export const coreState = {
  /** Normalized loader assembly progress: 0 = scattered, 1 = assembled */
  assembly: 1,
  /** Continuous page scroll progress 0..1 */
  scrollProgress: 0,
  /** Per-section choreography weights (0..1) */
  shellOpen: 0,
  orbitSpread: 0,
  cartridgeSlide: 0,
  stackSpread: 0,
  /** Vertical offset shifting core smoothly relative to viewport text */
  coreOffsetX: 0,
  coreOffsetY: 0,
  coreScale: 1,
  /** Active skill filter category for orbital illumination */
  activeSkillCategory: 'all' as 'all' | SkillCategoryId,
  /** Slugs of projects currently highlighted by a skill selection */
  highlightedProjectSlugs: [] as string[],
  /** Active hovered/open project index (-1 = none) */
  activeProjectIndex: -1,
  /** Monotonic counter bumped when user taps core 5x */
  burstNonce: 0,
  /** Manual tap impulse for micro-bounce feedback */
  tapImpulse: 0,
  /** Manual target spin velocity override */
  spinImpulse: 0,
  /** Whether the user is on a reduced-motion device */
  reducedMotion: false,
  /** Current normalized horizontal pointer (-1..1) */
  pointerX: 0,
  /** Current normalized vertical pointer (-1..1) */
  pointerY: 0,
};
