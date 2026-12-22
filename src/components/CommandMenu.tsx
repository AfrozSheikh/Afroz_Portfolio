'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Copy,
  FileText,
  Layers,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { content } from '@/data/content';
import { SECTION_META, SECTION_ORDER } from '@/lib/scene-state';
import { usePortfolio } from '@/components/portfolio-provider';
import { sound } from '@/lib/sound';

interface CommandAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  accent?: string;
  run: () => void;
}

export function CommandMenu() {
  const router = useRouter();
  const {
    commandOpen,
    setCommandOpen,
    scrollToSection,
    openProject,
    toggleSound,
    soundOn,
    copyEmail,
  } = usePortfolio();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [commandOpen]);

  const actions = useMemo<CommandAction[]>(() => {
    const navActions: CommandAction[] = SECTION_ORDER.map((id) => ({
      id: `sec-${id}`,
      group: 'Navigate',
      label: `Go to ${SECTION_META[id].label}`,
      hint: SECTION_META[id].layer,
      run: () => scrollToSection(id),
    }));

    const projectActions: CommandAction[] = content.projects.map((p, idx) => ({
      id: `proj-${p.slug}`,
      group: 'Projects',
      label: p.name,
      hint: p.indexCode,
      accent: p.accent,
      run: () => openProject(idx),
    }));

    const utilityActions: CommandAction[] = [
      {
        id: 'quick-view',
        group: 'Utilities',
        label: 'Open Quick View Page',
        hint: '/quick-view',
        accent: '#C6FF3D',
        run: () => router.push('/quick-view'),
      },
      {
        id: 'copy-email',
        group: 'Utilities',
        label: 'Copy email address',
        hint: content.contact.email,
        run: () => {
          void copyEmail();
        },
      },
      {
        id: 'toggle-sound',
        group: 'Utilities',
        label: soundOn ? 'Mute sound effects' : 'Enable sound effects',
        hint: soundOn ? 'ON' : 'OFF',
        run: toggleSound,
      },
    ];

    const socialActions: CommandAction[] = content.socials.map((s) => ({
      id: `soc-${s.id}`,
      group: 'Links',
      label: s.label,
      hint: s.handle,
      run: () => window.open(s.url, '_blank', 'noopener,noreferrer'),
    }));

    return [...navActions, ...projectActions, ...utilityActions, ...socialActions];
  }, [copyEmail, openProject, router, scrollToSection, soundOn, toggleSound]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q))
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandOpen) return null;

  const execute = (action: CommandAction) => {
    setCommandOpen(false);
    action.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      sound.tick();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      sound.tick();
      setSelectedIndex(
        (prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length)
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      execute(filtered[selectedIndex]);
    }
  };

  const groups = Array.from(new Set(filtered.map((a) => a.group)));

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-bg/75 px-4 pt-[12vh] backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
      onClick={() => {
        sound.close();
        setCommandOpen(false);
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-ink/15 bg-surface shadow-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-accent" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, open project, or run action..."
            className="w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
            aria-label="Search commands"
          />
          <button
            type="button"
            onClick={() => {
              sound.close();
              setCommandOpen(false);
            }}
            aria-label="Close command menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center font-mono text-xs uppercase tracking-[0.16em] text-muted">
              No matching commands
            </div>
          ) : (
            groups.map((group) => (
              <div key={group} className="mb-2 last:mb-0">
                <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  {group}
                </div>
                {filtered
                  .filter((a) => a.group === group)
                  .map((action) => {
                    const globalIdx = filtered.findIndex((f) => f.id === action.id);
                    const isSelected = globalIdx === selectedIndex;
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        onClick={() => execute(action)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-4 rounded-xl px-3 py-2 text-left transition duration-150 ${
                          isSelected
                            ? 'bg-ink/[0.08] text-ink'
                            : 'text-ink/80 hover:bg-ink/[0.05]'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          {action.group === 'Navigate' ? (
                            <Layers className="h-4 w-4 text-accent/80" />
                          ) : action.group === 'Projects' ? (
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: action.accent || '#C6FF3D' }}
                            />
                          ) : action.id === 'copy-email' ? (
                            <Copy className="h-4 w-4 text-muted" />
                          ) : action.id === 'quick-view' ? (
                            <FileText className="h-4 w-4 text-accent" />
                          ) : action.id === 'toggle-sound' ? (
                            soundOn ? (
                              <Volume2 className="h-4 w-4 text-accent" />
                            ) : (
                              <VolumeX className="h-4 w-4 text-muted" />
                            )
                          ) : (
                            <ArrowUpRight className="h-4 w-4 text-muted" />
                          )}
                          <span className="text-sm font-medium">{action.label}</span>
                        </span>
                        {action.hint && (
                          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:inline">
                            {action.hint}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-ink/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          <span>Arrows to select • Enter to run</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
