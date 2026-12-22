'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { content, getRelatedProjectSlugs, type SkillCategoryId, type SkillItem } from '@/data/content';
import { coreState, SECTION_ORDER, type SectionId } from '@/lib/scene-state';
import { setSoundEnabled, sound } from '@/lib/sound';

interface ToastState {
  message: string;
  accent?: string;
}

interface PortfolioContextValue {
  activeSection: SectionId;
  setActiveSection: (id: SectionId) => void;
  scrollProgress: number;
  setScrollProgress: (value: number) => void;
  soundOn: boolean;
  toggleSound: () => void;
  reducedMotion: boolean;
  lowPower: boolean;
  commandOpen: boolean;
  setCommandOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeProjectIndex: number | null;
  openProject: (indexOrSlug: number | string) => void;
  closeProject: () => void;
  nextProject: () => void;
  prevProject: () => void;
  selectedSkill: SkillItem | null;
  activeSkillCategory: 'all' | SkillCategoryId;
  selectSkill: (skill: SkillItem | null, category?: 'all' | SkillCategoryId) => void;
  setSkillCategory: (category: 'all' | SkillCategoryId) => void;
  highlightedProjectSlugs: string[];
  cursorLabel: string;
  setCursorLabel: (label: string) => void;
  toast: ToastState | null;
  showToast: (message: string, accent?: string) => void;
  copyEmail: () => Promise<void>;
  registerCoreTap: () => void;
  coreTapCount: number;
  scrollToSection: (id: SectionId) => void;
  registerScrollHandler: (fn: (id: SectionId) => void) => void;
  loaderDone: boolean;
  setLoaderDone: (done: boolean) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [activeProjectIndex, setActiveProjectIndex] = useState<number | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [activeSkillCategory, setActiveSkillCategoryState] = useState<'all' | SkillCategoryId>('all');
  const [cursorLabel, setCursorLabel] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [coreTapCount, setCoreTapCount] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const tapResetRef = useRef<number | null>(null);
  const scrollHandlerRef = useRef<((id: SectionId) => void) | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReducedMotion(mq.matches);
      coreState.reducedMotion = mq.matches;
    };
    apply();
    mq.addEventListener('change', apply);

    const cores = navigator.hardwareConcurrency || 4;
    const isNarrow = window.innerWidth < 768;
    const deviceMemory = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
    setLowPower(cores <= 4 || deviceMemory <= 4 || isNarrow);

    return () => mq.removeEventListener('change', apply);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut & Escape / Arrow navigation for projects
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => {
          const next = !prev;
          if (next) sound.open();
          else sound.close();
          return next;
        });
        return;
      }

      if (activeProjectIndex !== null && !commandOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          sound.close();
          setActiveProjectIndex(null);
          coreState.activeProjectIndex = -1;
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          sound.tick();
          setActiveProjectIndex((prev) => {
            const next = ((prev ?? 0) + 1) % content.projects.length;
            coreState.activeProjectIndex = next;
            return next;
          });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          sound.tick();
          setActiveProjectIndex((prev) => {
            const next =
              ((prev ?? 0) - 1 + content.projects.length) % content.projects.length;
            coreState.activeProjectIndex = next;
            return next;
          });
        }
      } else if (e.key === 'Escape' && commandOpen) {
        e.preventDefault();
        sound.close();
        setCommandOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProjectIndex, commandOpen]);

  // Global pointer tracking for 3D core subtle parallax
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      coreState.pointerX = nx;
      coreState.pointerY = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const showToast = useCallback((message: string, accent = '#C6FF3D') => {
    setToast({ message, accent });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      if (next) sound.click();
      showToast(next ? 'Sound effects enabled' : 'Sound effects muted', next ? '#C6FF3D' : '#8B8F98');
      return next;
    });
  }, [showToast]);

  const highlightedProjectSlugs = useMemo(() => {
    if (!selectedSkill) return [];
    return getRelatedProjectSlugs(selectedSkill);
  }, [selectedSkill]);

  useEffect(() => {
    coreState.highlightedProjectSlugs = highlightedProjectSlugs;
  }, [highlightedProjectSlugs]);

  const selectSkill = useCallback(
    (skill: SkillItem | null, category?: 'all' | SkillCategoryId) => {
      setSelectedSkill((prev) => {
        if (skill && prev?.name === skill.name) {
          sound.tick();
          return null;
        }
        if (skill) sound.select();
        return skill;
      });
      if (category) {
        setActiveSkillCategoryState(category);
        coreState.activeSkillCategory = category;
      }
    },
    []
  );

  const setSkillCategory = useCallback((category: 'all' | SkillCategoryId) => {
    sound.tick();
    setActiveSkillCategoryState(category);
    coreState.activeSkillCategory = category;
    setSelectedSkill(null);
  }, []);

  const openProject = useCallback((indexOrSlug: number | string) => {
    const idx =
      typeof indexOrSlug === 'number'
        ? indexOrSlug
        : content.projects.findIndex((p) => p.slug === indexOrSlug);
    if (idx < 0 || idx >= content.projects.length) return;
    sound.open();
    setActiveProjectIndex(idx);
    coreState.activeProjectIndex = idx;
  }, []);

  const closeProject = useCallback(() => {
    sound.close();
    setActiveProjectIndex(null);
    coreState.activeProjectIndex = -1;
  }, []);

  const nextProject = useCallback(() => {
    sound.tick();
    setActiveProjectIndex((prev) => {
      if (prev === null) return 0;
      const next = (prev + 1) % content.projects.length;
      coreState.activeProjectIndex = next;
      return next;
    });
  }, []);

  const prevProject = useCallback(() => {
    sound.tick();
    setActiveProjectIndex((prev) => {
      if (prev === null) return 0;
      const next = (prev - 1 + content.projects.length) % content.projects.length;
      coreState.activeProjectIndex = next;
      return next;
    });
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content.contact.email);
      sound.copy();
      showToast(`Copied ${content.contact.email}`, '#C6FF3D');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content.contact.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      sound.copy();
      showToast(`Copied ${content.contact.email}`, '#C6FF3D');
    }
  }, [showToast]);

  const registerCoreTap = useCallback(() => {
    coreState.tapImpulse = 1;
    if (tapResetRef.current) window.clearTimeout(tapResetRef.current);

    setCoreTapCount((prev) => {
      const next = prev + 1;
      if (next >= 5) {
        coreState.burstNonce += 1;
        sound.burst();
        showToast('Core overload — rebuilding assembly', '#FF6A2B');
        return 0;
      }
      sound.tick();
      if (next === 3) showToast('2 more taps...', '#C6FF3D');
      if (next === 4) showToast('1 more tap...', '#FF6A2B');
      tapResetRef.current = window.setTimeout(() => setCoreTapCount(0), 2200);
      return next;
    });
  }, [showToast]);

  const registerScrollHandler = useCallback((fn: (id: SectionId) => void) => {
    scrollHandlerRef.current = fn;
  }, []);

  const scrollToSection = useCallback((id: SectionId) => {
    sound.tick();
    if (!SECTION_ORDER.includes(id)) return;
    if (scrollHandlerRef.current) {
      scrollHandlerRef.current(id);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      activeSection,
      setActiveSection,
      scrollProgress,
      setScrollProgress,
      soundOn,
      toggleSound,
      reducedMotion,
      lowPower,
      commandOpen,
      setCommandOpen,
      activeProjectIndex,
      openProject,
      closeProject,
      nextProject,
      prevProject,
      selectedSkill,
      activeSkillCategory,
      selectSkill,
      setSkillCategory,
      highlightedProjectSlugs,
      cursorLabel,
      setCursorLabel,
      toast,
      showToast,
      copyEmail,
      registerCoreTap,
      coreTapCount,
      scrollToSection,
      registerScrollHandler,
      loaderDone,
      setLoaderDone,
    }),
    [
      activeSection,
      scrollProgress,
      soundOn,
      toggleSound,
      reducedMotion,
      lowPower,
      commandOpen,
      activeProjectIndex,
      openProject,
      closeProject,
      nextProject,
      prevProject,
      selectedSkill,
      activeSkillCategory,
      selectSkill,
      setSkillCategory,
      highlightedProjectSlugs,
      cursorLabel,
      toast,
      showToast,
      copyEmail,
      registerCoreTap,
      coreTapCount,
      scrollToSection,
      registerScrollHandler,
      loaderDone,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
