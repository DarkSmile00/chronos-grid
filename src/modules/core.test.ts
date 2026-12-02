import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveInitialTheme,
  getNextTheme,
  persistTheme,
  THEME_STORAGE_KEY,
  type ThemeStorage,
} from './theme';
import { resolveNextTabFromKey, getTabElementIds, isWorkspaceTabId } from './tabs';
import { computePlanPrice, getTierById, PRICING_TIERS } from './billing';
import {
  INITIAL_SPRINT_TASKS,
  toggleTaskCompletion,
  cycleTaskStatus,
  addSprintTask,
  getSprintStats,
  TIMELINE_MILESTONES,
  filterTimelineMilestones,
  formatTimerSeconds,
  computeTimerProgress,
  SHORTCUT_DIRECTORY,
  filterShortcuts,
  validateEmailAddress,
} from './workspace';
import { getQuarterVelocity } from './velocity';
import { resolveGlobalShortcut, formatCapturedKey } from './shortcuts';

function createMemoryStorage(initial: Record<string, string> = {}): ThemeStorage & {
  store: Record<string, string>;
} {
  const store = { ...initial };
  return {
    store,
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key: string, value: string) {
      store[key] = value;
    },
  };
}

test('theme module defaults to dark and persists toggles', () => {
  const emptyStorage = createMemoryStorage();
  assert.equal(resolveInitialTheme(emptyStorage), 'dark');

  const next = getNextTheme('dark');
  assert.equal(next, 'light');
  persistTheme(next, emptyStorage);
  assert.equal(emptyStorage.store[THEME_STORAGE_KEY], 'light');
  assert.equal(resolveInitialTheme(emptyStorage), 'light');
});

test('tabs module wraps arrow navigation and validates IDs', () => {
  assert.equal(isWorkspaceTabId('sprint'), true);
  assert.equal(isWorkspaceTabId('unknown'), false);
  assert.equal(resolveNextTabFromKey('sprint', 'ArrowRight'), 'timeline');
  assert.equal(resolveNextTabFromKey('shortcuts', 'ArrowRight'), 'sprint');
  assert.equal(resolveNextTabFromKey('sprint', 'ArrowLeft'), 'shortcuts');
  assert.equal(resolveNextTabFromKey('timeline', 'End'), 'shortcuts');
  assert.equal(resolveNextTabFromKey('focus', 'Home'), 'sprint');
  assert.deepEqual(getTabElementIds('focus'), {
    tabId: 'workspace-tab-focus',
    panelId: 'workspace-panel-focus',
  });
});

test('billing module calculates 25% annual savings accurately', () => {
  const freeAnnual = computePlanPrice(0, 'annual');
  assert.equal(freeAnnual.perMonth, 0);
  assert.equal(freeAnnual.annualSavingsAmount, 0);

  const proMonthly = computePlanPrice(12, 'monthly');
  assert.equal(proMonthly.perMonth, 12);

  const proAnnual = computePlanPrice(12, 'annual');
  assert.equal(proAnnual.perMonth, 9);
  assert.equal(proAnnual.billedAnnuallyTotal, 108);
  assert.equal(proAnnual.annualSavingsAmount, 36);

  const teamAnnual = computePlanPrice(29, 'annual');
  assert.equal(teamAnnual.perMonth, 22);
  assert.equal(PRICING_TIERS.length, 3);
  assert.equal(getTierById('team').name, 'Team');
});

test('sprint board reducers toggle, cycle, validate, and count tasks', () => {
  const initialStats = getSprintStats(INITIAL_SPRINT_TASKS);
  assert.equal(initialStats.total, 6);
  assert.equal(initialStats.done, 2);

  const toggled = toggleTaskCompletion(INITIAL_SPRINT_TASKS, 'task-2');
  assert.equal(toggled.find((t) => t.id === 'task-2')?.status, 'done');
  assert.equal(getSprintStats(toggled).done, 3);

  const cycled = cycleTaskStatus(INITIAL_SPRINT_TASKS, 'task-4');
  assert.equal(cycled.find((t) => t.id === 'task-4')?.status, 'in_progress');

  const invalidAdd = addSprintTask(INITIAL_SPRINT_TASKS, '  a ');
  assert.notEqual(invalidAdd.error, null);
  assert.equal(invalidAdd.tasks.length, INITIAL_SPRINT_TASKS.length);

  const validAdd = addSprintTask(INITIAL_SPRINT_TASKS, 'Ship static dist bundle');
  assert.equal(validAdd.error, null);
  assert.equal(validAdd.tasks.length, INITIAL_SPRINT_TASKS.length + 1);
  assert.equal(validAdd.tasks[0].title, 'Ship static dist bundle');
});

test('timeline, timer, shortcuts, velocity, and email helpers work deterministically', () => {
  const syncMilestones = filterTimelineMilestones(TIMELINE_MILESTONES, 'sync');
  assert.equal(syncMilestones.length, 2);
  assert.equal(filterTimelineMilestones(TIMELINE_MILESTONES, 'all').length, TIMELINE_MILESTONES.length);

  assert.equal(formatTimerSeconds(1500), '25:00');
  assert.equal(formatTimerSeconds(65), '01:05');
  assert.equal(formatTimerSeconds(-5), '00:00');
  assert.equal(computeTimerProgress(750, 1500), 50);

  const themeShortcuts = filterShortcuts(SHORTCUT_DIRECTORY, 'theme', 'all');
  assert.equal(themeShortcuts.length, 2);
  assert.equal(themeShortcuts.some((s) => s.id === 'sc-theme'), true);
  const exactTheme = filterShortcuts(SHORTCUT_DIRECTORY, 'Deep Graphite', 'all');
  assert.equal(exactTheme.length, 1);
  assert.equal(exactTheme[0].id, 'sc-theme');

  assert.equal(getQuarterVelocity('Q4').avgCycleDays, '1.8d');

  assert.equal(validateEmailAddress('').valid, false);
  assert.equal(validateEmailAddress('not-an-email').valid, false);
  assert.equal(validateEmailAddress('lead@chronosgrid.dev').valid, true);
});

test('global shortcut resolver handles single keys, modifiers, G-chords, and guards', () => {
  const base = { isEditing: false, modalOpen: false, pendingChord: null as 'g' | null };

  // Cmd+K and Ctrl+K work even while editing an input
  assert.deepEqual(
    resolveGlobalShortcut({ key: 'k', metaKey: true }, { ...base, isEditing: true }),
    { type: 'toggle_palette' }
  );
  assert.deepEqual(
    resolveGlobalShortcut({ key: 'K', ctrlKey: true, code: 'KeyK' }, { ...base, isEditing: true }),
    { type: 'toggle_palette' }
  );

  // Escape closes open modals regardless of editing state
  assert.deepEqual(
    resolveGlobalShortcut({ key: 'Escape' }, { isEditing: true, modalOpen: true, pendingChord: null }),
    { type: 'close_modals' }
  );

  // Shift+T toggles theme, but Cmd+Shift+T does NOT hijack browser tab reopen
  assert.deepEqual(resolveGlobalShortcut({ key: 'T', shiftKey: true }, base), {
    type: 'toggle_theme',
  });
  assert.deepEqual(
    resolveGlobalShortcut({ key: 'T', shiftKey: true, metaKey: true }, base),
    { type: 'none' }
  );

  // Single-key 1..4, C, N
  assert.deepEqual(resolveGlobalShortcut({ key: '1' }, base), {
    type: 'select_tab',
    tab: 'sprint',
    scrollToWorkspace: false,
  });
  assert.deepEqual(resolveGlobalShortcut({ key: '3' }, base), {
    type: 'select_tab',
    tab: 'focus',
    scrollToWorkspace: false,
  });
  assert.deepEqual(resolveGlobalShortcut({ key: 'c' }, base), { type: 'focus_new_task' });
  assert.deepEqual(resolveGlobalShortcut({ key: 'n' }, base), { type: 'open_get_started' });

  // Single keys are ignored while typing in an input
  assert.deepEqual(resolveGlobalShortcut({ key: '1' }, { ...base, isEditing: true }), {
    type: 'none',
  });
  assert.deepEqual(resolveGlobalShortcut({ key: 'n' }, { ...base, isEditing: true }), {
    type: 'none',
  });

  // G-chord start & targets
  assert.deepEqual(resolveGlobalShortcut({ key: 'g' }, base), { type: 'start_g_chord' });
  assert.deepEqual(resolveGlobalShortcut({ key: 'b' }, { ...base, pendingChord: 'g' }), {
    type: 'navigate_section',
    sectionId: 'grid-system',
  });
  assert.deepEqual(resolveGlobalShortcut({ key: 'p' }, { ...base, pendingChord: 'g' }), {
    type: 'navigate_section',
    sectionId: 'pricing',
  });
  assert.deepEqual(resolveGlobalShortcut({ key: 'c' }, { ...base, pendingChord: 'g' }), {
    type: 'navigate_section',
    sectionId: 'comparison',
  });
  assert.deepEqual(resolveGlobalShortcut({ key: 'w' }, { ...base, pendingChord: 'g' }), {
    type: 'navigate_section',
    sectionId: 'waitlist',
  });
  assert.deepEqual(resolveGlobalShortcut({ key: '4' }, { ...base, pendingChord: 'g' }), {
    type: 'select_tab',
    tab: 'shortcuts',
    scrollToWorkspace: true,
  });

  // Key capture formatting
  assert.equal(formatCapturedKey({ key: 'Shift' }), null);
  assert.equal(formatCapturedKey({ key: 'k', metaKey: true }), '⌘ + K');
  assert.equal(formatCapturedKey({ key: ' ', code: 'Space' }), 'Space');
});
