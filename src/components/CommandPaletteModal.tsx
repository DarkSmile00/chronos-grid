import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Moon, Search, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../modules/theme';
import type { WorkspaceTabId } from '../modules/tabs';

export interface PaletteCommand {
  id: string;
  label: string;
  group: string;
  shortcut: string;
  run: () => void;
}

interface CommandPaletteModalProps {
  open: boolean;
  theme: ThemeMode;
  onClose: () => void;
  onToggleTheme: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectWorkspaceTab: (tab: WorkspaceTabId) => void;
  onOpenGetStarted: () => void;
}

export function CommandPaletteModal({
  open,
  theme,
  onClose,
  onToggleTheme,
  onNavigateSection,
  onSelectWorkspaceTab,
  onOpenGetStarted,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const commands = useMemo<PaletteCommand[]>(
    () => [
      {
        id: 'cmd-theme',
        label: theme === 'dark' ? 'Switch to Light Mode (Pure Paper)' : 'Switch to Dark Mode (Deep Graphite)',
        group: 'Appearance',
        shortcut: '⇧T',
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'cmd-tab-sprint',
        label: 'Open Workspace: Sprint Board',
        group: 'Workspace Tabs',
        shortcut: '1',
        run: () => {
          onSelectWorkspaceTab('sprint');
          onNavigateSection('workspace');
          onClose();
        },
      },
      {
        id: 'cmd-tab-timeline',
        label: 'Open Workspace: Timeline View',
        group: 'Workspace Tabs',
        shortcut: '2',
        run: () => {
          onSelectWorkspaceTab('timeline');
          onNavigateSection('workspace');
          onClose();
        },
      },
      {
        id: 'cmd-tab-focus',
        label: 'Open Workspace: Focus Timer',
        group: 'Workspace Tabs',
        shortcut: '3',
        run: () => {
          onSelectWorkspaceTab('focus');
          onNavigateSection('workspace');
          onClose();
        },
      },
      {
        id: 'cmd-tab-shortcuts',
        label: 'Open Workspace: Keyboard Shortcuts',
        group: 'Workspace Tabs',
        shortcut: '4',
        run: () => {
          onSelectWorkspaceTab('shortcuts');
          onNavigateSection('workspace');
          onClose();
        },
      },
      {
        id: 'cmd-nav-grid',
        label: 'Jump to Responsive Bento Grid',
        group: 'Navigation',
        shortcut: 'G B',
        run: () => {
          onNavigateSection('grid-system');
          onClose();
        },
      },
      {
        id: 'cmd-nav-pricing',
        label: 'Jump to Pricing Grid',
        group: 'Navigation',
        shortcut: 'G P',
        run: () => {
          onNavigateSection('pricing');
          onClose();
        },
      },
      {
        id: 'cmd-nav-comparison',
        label: 'Jump to Feature Comparison Matrix',
        group: 'Navigation',
        shortcut: 'G C',
        run: () => {
          onNavigateSection('comparison');
          onClose();
        },
      },
      {
        id: 'cmd-nav-waitlist',
        label: 'Jump to Early Access Waitlist',
        group: 'Navigation',
        shortcut: 'G W',
        run: () => {
          onNavigateSection('waitlist');
          onClose();
        },
      },
      {
        id: 'cmd-get-started',
        label: 'Create New Chronos Grid Workspace',
        group: 'Actions',
        shortcut: 'N',
        run: () => {
          onClose();
          onOpenGetStarted();
        },
      },
    ],
    [theme, onToggleTheme, onClose, onSelectWorkspaceTab, onNavigateSection, onOpenGetStarted]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => `${cmd.label} ${cmd.group}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(0);
    }
  }, [filtered.length, activeIndex]);

  useEffect(() => {
    if (!open) return;
    const onPaletteKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (filtered.length > 0) {
          setActiveIndex((prev) => (prev + 1) % filtered.length);
        }
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (filtered.length > 0) {
          setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
        }
      } else if (event.key === 'Enter') {
        const target = event.target as HTMLElement | null;
        if (target && target.tagName === 'BUTTON') return;
        event.preventDefault();
        filtered[activeIndex]?.run();
      }
    };
    window.addEventListener('keydown', onPaletteKey);
    return () => window.removeEventListener('keydown', onPaletteKey);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-[2px] px-4 pt-[12vh]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="command-palette-title"
        className="w-full max-w-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111115] shadow-2xl"
      >
        <h2 id="command-palette-title" className="sr-only">
          Command Palette
        </h2>

        {/* Search input header */}
        <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <label htmlFor="command-palette-input" className="sr-only">
            Type a command or search sections
          </label>
          <input
            ref={inputRef}
            id="command-palette-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to section, switch tab, or toggle theme..."
            className="min-w-0 flex-1 bg-transparent text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 items-center justify-center border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Command list */}
        <ul
          role="listbox"
          aria-label="Available commands"
          className="max-h-80 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/80"
        >
          {filtered.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No commands found for &ldquo;{query}&rdquo;.
            </li>
          ) : (
            filtered.map((cmd, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li key={cmd.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={cmd.run}
                    className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-zinc-100 dark:bg-[#1a1a21] text-zinc-950 dark:text-zinc-50'
                        : 'text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {cmd.id === 'cmd-theme' ? (
                        theme === 'dark' ? (
                          <Sun className="h-4 w-4 shrink-0 text-[#f97316]" aria-hidden="true" />
                        ) : (
                          <Moon className="h-4 w-4 shrink-0 text-[#f97316]" aria-hidden="true" />
                        )
                      ) : (
                        <ArrowRight
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isSelected ? 'text-[#f97316]' : 'text-zinc-400'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0">
                        <span className="block truncate font-medium">{cmd.label}</span>
                        <span className="block font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                          {cmd.group}
                        </span>
                      </div>
                    </div>
                    <kbd className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#0a0a0c] px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 shrink-0">
                      {cmd.shortcut}
                    </kbd>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        {/* Footer keyboard hints */}
        <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0d0d10] px-4 py-2.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>↑↓ Navigate · ↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
