import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Command } from 'lucide-react';
import {
  applyThemeToDocument,
  getNextTheme,
  persistTheme,
  resolveInitialTheme,
  type ThemeMode,
} from './modules/theme';
import type { WorkspaceTabId } from './modules/tabs';
import type { BillingCycle, PlanTierId } from './modules/billing';
import { isEditableElement, resolveGlobalShortcut } from './modules/shortcuts';
import { Navbar } from './components/Navbar';
import { WorkspaceShowcase } from './components/WorkspaceShowcase';
import { BentoGrid } from './components/BentoGrid';
import { PricingSection } from './components/PricingSection';
import { ComparisonFooter } from './components/ComparisonFooter';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { GetStartedModal } from './components/GetStartedModal';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    resolveInitialTheme(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('sprint');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId>('pro');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [pendingChord, setPendingChord] = useState<'g' | null>(null);
  const chordTimerRef = useRef<number | null>(null);
  const pendingChordRef = useRef<'g' | null>(null);

  const modalOpen = paletteOpen || getStartedOpen;

  const clearChord = useCallback(() => {
    pendingChordRef.current = null;
    setPendingChord(null);
    if (chordTimerRef.current !== null) {
      window.clearTimeout(chordTimerRef.current);
      chordTimerRef.current = null;
    }
  }, []);

  const startGChord = useCallback(() => {
    clearChord();
    pendingChordRef.current = 'g';
    setPendingChord('g');
    chordTimerRef.current = window.setTimeout(() => {
      pendingChordRef.current = null;
      setPendingChord(null);
      chordTimerRef.current = null;
    }, 1500);
  }, [clearChord]);

  // Sync theme to document root and localStorage
  useEffect(() => {
    applyThemeToDocument(theme);
    persistTheme(theme, typeof window !== 'undefined' ? window.localStorage : null);
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => getNextTheme(prev));
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleJumpToShortcuts = useCallback(() => {
    setActiveTab('shortcuts');
    handleNavigateSection('workspace');
  }, [handleNavigateSection]);

  const handleSelectPlanFromPricing = useCallback((tierId: PlanTierId) => {
    setSelectedPlan(tierId);
    setGetStartedOpen(true);
  }, []);

  const focusNewTaskInput = useCallback(() => {
    setActiveTab('sprint');
    handleNavigateSection('workspace');
    window.setTimeout(() => {
      document.getElementById('sprint-new-task')?.focus();
    }, 60);
  }, [handleNavigateSection]);

  const handleRunShortcutById = useCallback(
    (shortcutId: string) => {
      switch (shortcutId) {
        case 'sc-cmd':
          setGetStartedOpen(false);
          setPaletteOpen(true);
          break;
        case 'sc-theme':
          handleToggleTheme();
          break;
        case 'sc-tab-1':
          setActiveTab('sprint');
          break;
        case 'sc-tab-2':
          setActiveTab('timeline');
          break;
        case 'sc-tab-3':
          setActiveTab('focus');
          break;
        case 'sc-tab-4':
          setActiveTab('shortcuts');
          break;
        case 'sc-new-task':
          focusNewTaskInput();
          break;
        case 'sc-new-workspace':
          setPaletteOpen(false);
          setGetStartedOpen(true);
          break;
        case 'sc-timer-toggle':
        case 'sc-timer-reset':
          setActiveTab('focus');
          break;
        case 'sc-bento':
          handleNavigateSection('grid-system');
          break;
        case 'sc-pricing':
          handleNavigateSection('pricing');
          break;
        case 'sc-comparison':
          handleNavigateSection('comparison');
          break;
        case 'sc-waitlist':
          handleNavigateSection('waitlist');
          break;
        case 'sc-esc':
          setPaletteOpen(false);
          setGetStartedOpen(false);
          break;
        default:
          break;
      }
    },
    [handleToggleTheme, focusNewTaskInput, handleNavigateSection]
  );

  // Global keyboard shortcuts via modular resolver (capture phase ensures Ctrl/Cmd+K & Esc never miss)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const action = resolveGlobalShortcut(event, {
        isEditing: isEditableElement(event.target),
        modalOpen,
        pendingChord: pendingChordRef.current,
      });

      if (action.type === 'none') {
        return;
      }

      switch (action.type) {
        case 'toggle_palette':
          event.preventDefault();
          clearChord();
          setGetStartedOpen(false);
          setPaletteOpen((prev) => !prev);
          break;
        case 'close_modals':
          event.preventDefault();
          clearChord();
          setPaletteOpen(false);
          setGetStartedOpen(false);
          break;
        case 'toggle_theme':
          event.preventDefault();
          clearChord();
          handleToggleTheme();
          break;
        case 'open_get_started':
          event.preventDefault();
          clearChord();
          setPaletteOpen(false);
          setGetStartedOpen(true);
          break;
        case 'select_tab':
          event.preventDefault();
          clearChord();
          setActiveTab(action.tab);
          if (action.scrollToWorkspace) {
            handleNavigateSection('workspace');
          }
          break;
        case 'navigate_section':
          event.preventDefault();
          clearChord();
          handleNavigateSection(action.sectionId);
          break;
        case 'focus_new_task':
          event.preventDefault();
          clearChord();
          focusNewTaskInput();
          break;
        case 'start_g_chord':
          event.preventDefault();
          startGChord();
          break;
        case 'cancel_chord':
          clearChord();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => {
      clearChord();
      window.removeEventListener('keydown', onKeyDown, { capture: true });
    };
  }, [
    modalOpen,
    clearChord,
    startGChord,
    handleToggleTheme,
    handleNavigateSection,
    focusNewTaskInput,
  ]);

  return (
    <div id="top" className="min-h-screen bg-[#fafafa] text-[#0f1014] dark:bg-[#0a0a0c] dark:text-[#f4f4f6] transition-colors duration-150">
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenGetStarted={() => setGetStartedOpen(true)}
        onJumpToShortcuts={handleJumpToShortcuts}
      />

      <main>
        {/* Hero Section + Centerpiece Live Interactive Tabbed Workspace */}
        <section className="relative border-b border-zinc-200 dark:border-zinc-800 swiss-grid-bg">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-14 sm:pt-20 pb-16 sm:pb-24">
            {/* Editorial Headline & Primary Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12 sm:mb-14">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs text-[#f97316] tracking-wide">
                  Structured Speed for Focused Teams
                </p>
                <h1 className="mt-3 text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.06] tracking-tight text-zinc-950 dark:text-zinc-50 [text-wrap:balance]">
                  Plan sprints, timelines, and focus blocks on one Swiss grid.
                </h1>
              </div>

              <div className="lg:col-span-5 flex flex-col items-start gap-5">
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Chronos Grid replaces nested dashboards with a modular, keyboard-first workspace built for sub-50ms synchronization and zero runtime bloat.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full">
                  <button
                    type="button"
                    onClick={() => setGetStartedOpen(true)}
                    className="inline-flex items-center justify-center gap-2 bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ea580c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Start Free Workspace</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaletteOpen(true)}
                    aria-label="Open Command Palette (Cmd+K)"
                    className="inline-flex items-center justify-center gap-2 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111115] px-4 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:border-zinc-500 dark:hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Command className="h-3.5 w-3.5 text-[#f97316]" aria-hidden="true" />
                    <span>Command Palette</span>
                    <kbd className="ml-1 border border-zinc-200 dark:border-zinc-700 px-1.5 py-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      ⌘K
                    </kbd>
                  </button>
                </div>
              </div>
            </div>

            {/* Key Architectural Proofs Strip */}
            <dl className="mb-8 grid grid-cols-2 lg:grid-cols-4 gap-px border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800">
              {[
                { label: 'Median Edge Sync', value: '34 ms', detail: 'CRDT binary deltas' },
                { label: 'Static Bundle Size', value: '48.7 kB', detail: 'Zero external runtime bloat' },
                { label: 'Interactive Views', value: '4 Modes', detail: 'Board · Timeline · Timer · Keys' },
                { label: 'Keyboard Coverage', value: '100%', detail: 'Home-row & ⌘K navigable' },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="bg-white/95 dark:bg-[#111115]/95 px-4 sm:px-5 py-4"
                >
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">{spec.label}</dt>
                  <dd className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-lg sm:text-xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                      {spec.value}
                    </span>
                    <span className="hidden sm:inline text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {spec.detail}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            {/* Centerpiece Live 4-Tab Interactive Workspace */}
            <WorkspaceShowcase
              activeTab={activeTab}
              modalOpen={modalOpen}
              onTabChange={setActiveTab}
              onOpenCommandPalette={() => setPaletteOpen(true)}
              onRunShortcut={handleRunShortcutById}
            />
          </div>
        </section>

        {/* Responsive 6-Card Swiss Bento Grid */}
        <BentoGrid />

        {/* Clean Monthly / Annual Pricing Grid */}
        <PricingSection
          billingCycle={billingCycle}
          onBillingCycleChange={setBillingCycle}
          onSelectPlan={handleSelectPlanFromPricing}
        />

        {/* Minimalist Feature Comparison Table, Waitlist & Footer */}
        <ComparisonFooter
          onOpenCommandPalette={() => setPaletteOpen(true)}
          onJumpToShortcuts={handleJumpToShortcuts}
        />
      </main>

      {/* Transient Chord Indicator (visible only while waiting for second key of G-chord) */}
      {pendingChord === 'g' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111115] px-3.5 py-2 font-mono text-xs text-zinc-800 dark:text-zinc-200 shadow-lg"
        >
          <kbd className="border border-[#f97316] bg-[#f97316]/10 px-1.5 py-0.5 text-[#f97316] font-semibold">
            G
          </kbd>
          <span>then 1–4, B, P, C, or W</span>
        </div>
      )}

      {/* Modals */}
      <CommandPaletteModal
        open={paletteOpen}
        theme={theme}
        onClose={() => setPaletteOpen(false)}
        onToggleTheme={handleToggleTheme}
        onNavigateSection={handleNavigateSection}
        onSelectWorkspaceTab={setActiveTab}
        onOpenGetStarted={() => setGetStartedOpen(true)}
      />

      <GetStartedModal
        open={getStartedOpen}
        selectedPlan={selectedPlan}
        billingCycle={billingCycle}
        onSelectPlan={setSelectedPlan}
        onBillingCycleChange={setBillingCycle}
        onClose={() => setGetStartedOpen(false)}
      />
    </div>
  );
}
