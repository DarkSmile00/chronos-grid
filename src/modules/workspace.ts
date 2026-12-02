export type TaskStatus = 'backlog' | 'in_progress' | 'done';
export type TaskPriority = 'P0' | 'P1' | 'P2';

export interface SprintTask {
  id: string;
  code: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  owner: string;
  estimate: string;
}

export const INITIAL_SPRINT_TASKS: readonly SprintTask[] = [
  {
    id: 'task-1',
    code: 'CG-104',
    title: 'Implement deterministic CRDT delta compression',
    status: 'done',
    priority: 'P0',
    owner: 'M. Lindqvist',
    estimate: '3h',
  },
  {
    id: 'task-2',
    code: 'CG-108',
    title: 'Enforce 1px Swiss grid hairline alignment across breakpoints',
    status: 'in_progress',
    priority: 'P0',
    owner: 'K. Takahashi',
    estimate: '2h',
  },
  {
    id: 'task-3',
    code: 'CG-112',
    title: 'Wire keyboard roving tabindex for command palette actions',
    status: 'in_progress',
    priority: 'P1',
    owner: 'S. Verma',
    estimate: '1.5h',
  },
  {
    id: 'task-4',
    code: 'CG-115',
    title: 'Add IndexedDB offline queue replay verification tests',
    status: 'backlog',
    priority: 'P1',
    owner: 'R. Alvarez',
    estimate: '4h',
  },
  {
    id: 'task-5',
    code: 'CG-119',
    title: 'Publish zero-bloat static bundle audit for Cloudflare Pages',
    status: 'done',
    priority: 'P2',
    owner: 'E. Chen',
    estimate: '1h',
  },
  {
    id: 'task-6',
    code: 'CG-122',
    title: 'Optimize tabular-nums reflow in quarterly velocity table',
    status: 'backlog',
    priority: 'P2',
    owner: 'M. Lindqvist',
    estimate: '2h',
  },
];

export function toggleTaskCompletion(tasks: readonly SprintTask[], taskId: string): SprintTask[] {
  return tasks.map((task) => {
    if (task.id !== taskId) return task;
    return {
      ...task,
      status: task.status === 'done' ? 'in_progress' : 'done',
    };
  });
}

export function cycleTaskStatus(tasks: readonly SprintTask[], taskId: string): SprintTask[] {
  const order: TaskStatus[] = ['backlog', 'in_progress', 'done'];
  return tasks.map((task) => {
    if (task.id !== taskId) return task;
    const nextIndex = (order.indexOf(task.status) + 1) % order.length;
    return {
      ...task,
      status: order[nextIndex],
    };
  });
}

export function addSprintTask(
  tasks: readonly SprintTask[],
  rawTitle: string,
  priority: TaskPriority = 'P1'
): { tasks: SprintTask[]; error: string | null } {
  const title = rawTitle.trim();
  if (title.length < 3) {
    return {
      tasks: [...tasks],
      error: 'Enter at least 3 characters for a task title.',
    };
  }

  const nextCodeNum = 123 + tasks.length;
  const newTask: SprintTask = {
    id: `task-${Date.now()}-${tasks.length}`,
    code: `CG-${nextCodeNum}`,
    title,
    status: 'backlog',
    priority,
    owner: 'You',
    estimate: '2h',
  };

  return {
    tasks: [newTask, ...tasks],
    error: null,
  };
}

export function getSprintStats(tasks: readonly SprintTask[]): {
  total: number;
  done: number;
  inProgress: number;
  backlog: number;
  percentComplete: number;
} {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const backlog = tasks.filter((t) => t.status === 'backlog').length;
  const percentComplete = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, inProgress, backlog, percentComplete };
}

/* ---------------- Timeline View ---------------- */

export type TimelineTrack = 'all' | 'core' | 'sync' | 'ui';

export interface TimelineMilestone {
  id: string;
  code: string;
  title: string;
  track: Exclude<TimelineTrack, 'all'>;
  trackLabel: string;
  startWeek: number; // 1..6
  spanWeeks: number; // 1..4
  progress: number; // 0..100
  owner: string;
  deliverable: string;
}

export const TIMELINE_WEEKS = ['W44', 'W45', 'W46', 'W47', 'W48', 'W49'] as const;

export const TIMELINE_MILESTONES: readonly TimelineMilestone[] = [
  {
    id: 'ms-1',
    code: 'M1',
    title: 'Local Delta Graph Core',
    track: 'core',
    trackLabel: 'Core Engine',
    startWeek: 1,
    spanWeeks: 2,
    progress: 100,
    owner: 'M. Lindqvist',
    deliverable: 'Zero-allocation state graph with sub-millisecond local reads.',
  },
  {
    id: 'ms-2',
    code: 'M2',
    title: 'Edge Relay Multiplexer',
    track: 'sync',
    trackLabel: 'Sync Layer',
    startWeek: 2,
    spanWeeks: 3,
    progress: 78,
    owner: 'R. Alvarez',
    deliverable: 'WebSocket frame batching achieving 34 ms median propagation.',
  },
  {
    id: 'ms-3',
    code: 'M3',
    title: 'Swiss Grid Layout Engine',
    track: 'ui',
    trackLabel: 'Client UI',
    startWeek: 3,
    spanWeeks: 2,
    progress: 90,
    owner: 'K. Takahashi',
    deliverable: 'Mathematically aligned 12-column hairline layout from 360px to 2560px.',
  },
  {
    id: 'ms-4',
    code: 'M4',
    title: 'Offline Conflict Reconciler',
    track: 'sync',
    trackLabel: 'Sync Layer',
    startWeek: 4,
    spanWeeks: 2,
    progress: 45,
    owner: 'S. Verma',
    deliverable: 'Deterministic last-writer-wins field merge on reconnect.',
  },
  {
    id: 'ms-5',
    code: 'M5',
    title: 'Keyboard Command Surface',
    track: 'ui',
    trackLabel: 'Client UI',
    startWeek: 5,
    spanWeeks: 2,
    progress: 30,
    owner: 'E. Chen',
    deliverable: 'Full home-row navigation across boards, modals, and filters.',
  },
];

export function filterTimelineMilestones(
  milestones: readonly TimelineMilestone[],
  track: TimelineTrack
): TimelineMilestone[] {
  if (track === 'all') return [...milestones];
  return milestones.filter((item) => item.track === track);
}

/* ---------------- Focus Timer ---------------- */

export type TimerPresetId = 'focus' | 'deep' | 'break';

export interface TimerPreset {
  id: TimerPresetId;
  label: string;
  minutes: number;
  seconds: number;
}

export const TIMER_PRESETS: readonly TimerPreset[] = [
  { id: 'focus', label: 'Focus Sprint', minutes: 25, seconds: 25 * 60 },
  { id: 'deep', label: 'Deep Block', minutes: 50, seconds: 50 * 60 },
  { id: 'break', label: 'Recovery', minutes: 10, seconds: 10 * 60 },
];

export function formatTimerSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeTimerProgress(remainingSeconds: number, totalSeconds: number): number {
  if (totalSeconds <= 0) return 0;
  const elapsed = Math.max(0, totalSeconds - remainingSeconds);
  return Math.min(100, Math.round((elapsed / totalSeconds) * 100));
}

/* ---------------- Keyboard Shortcuts ---------------- */

export type ShortcutCategory = 'all' | 'navigation' | 'workspace' | 'timer';

export interface ShortcutEntry {
  id: string;
  keys: readonly string[];
  action: string;
  description: string;
  category: Exclude<ShortcutCategory, 'all'>;
  categoryLabel: string;
}

export const SHORTCUT_DIRECTORY: readonly ShortcutEntry[] = [
  {
    id: 'sc-cmd',
    keys: ['⌘', 'K'],
    action: 'Open Command Palette',
    description: 'Jump to any section, switch workspace tabs, or toggle theme (Ctrl+K on Windows/Linux).',
    category: 'navigation',
    categoryLabel: 'Navigation',
  },
  {
    id: 'sc-theme',
    keys: ['⇧', 'T'],
    action: 'Toggle Light / Dark Theme',
    description: 'Switch instantly between Deep Graphite and Pure Paper.',
    category: 'navigation',
    categoryLabel: 'Navigation',
  },
  {
    id: 'sc-tab-1',
    keys: ['1'],
    action: 'Focus Sprint Board',
    description: 'Switch to the interactive Sprint Board view (or press G then 1).',
    category: 'workspace',
    categoryLabel: 'Workspace',
  },
  {
    id: 'sc-tab-2',
    keys: ['2'],
    action: 'Focus Timeline View',
    description: 'Inspect weekly tracks and milestone delivery windows (or press G then 2).',
    category: 'workspace',
    categoryLabel: 'Workspace',
  },
  {
    id: 'sc-tab-3',
    keys: ['3'],
    action: 'Focus Timer Panel',
    description: 'Open the deep-work interval timer bound to your active issue (or press G then 3).',
    category: 'timer',
    categoryLabel: 'Timer',
  },
  {
    id: 'sc-tab-4',
    keys: ['4'],
    action: 'Open Shortcuts Directory',
    description: 'View and test all active keyboard bindings (or press G then 4).',
    category: 'workspace',
    categoryLabel: 'Workspace',
  },
  {
    id: 'sc-new-task',
    keys: ['C'],
    action: 'Create Sprint Task',
    description: 'Jump directly to the quick-add input on the Sprint Board.',
    category: 'workspace',
    categoryLabel: 'Workspace',
  },
  {
    id: 'sc-new-workspace',
    keys: ['N'],
    action: 'Initialize New Workspace',
    description: 'Open the Get Started modal to reserve a new team workspace.',
    category: 'workspace',
    categoryLabel: 'Workspace',
  },
  {
    id: 'sc-timer-toggle',
    keys: ['Space'],
    action: 'Start / Pause Focus Timer',
    description: 'Toggle active countdown execution when viewing the Focus Timer.',
    category: 'timer',
    categoryLabel: 'Timer',
  },
  {
    id: 'sc-timer-reset',
    keys: ['R'],
    action: 'Reset Active Interval',
    description: 'Restore the selected focus block back to its full duration.',
    category: 'timer',
    categoryLabel: 'Timer',
  },
  {
    id: 'sc-bento',
    keys: ['G', 'B'],
    action: 'Jump to Bento Grid',
    description: 'Scroll directly to the 6-card responsive architecture grid.',
    category: 'navigation',
    categoryLabel: 'Navigation',
  },
  {
    id: 'sc-pricing',
    keys: ['G', 'P'],
    action: 'Jump to Pricing Grid',
    description: 'Scroll directly to plan tiers and monthly/annual toggle.',
    category: 'navigation',
    categoryLabel: 'Navigation',
  },
  {
    id: 'sc-comparison',
    keys: ['G', 'C'],
    action: 'Jump to Comparison Matrix',
    description: 'Scroll to the feature limits comparison table across tiers.',
    category: 'navigation',
    categoryLabel: 'Navigation',
  },
  {
    id: 'sc-waitlist',
    keys: ['G', 'W'],
    action: 'Jump to Early Access Waitlist',
    description: 'Scroll to the release digest waitlist form in the footer.',
    category: 'navigation',
    categoryLabel: 'Navigation',
  },
  {
    id: 'sc-esc',
    keys: ['Esc'],
    action: 'Close Active Modal',
    description: 'Dismiss the Command Palette or Get Started dialog immediately.',
    category: 'navigation',
    categoryLabel: 'Navigation',
  },
];

export function filterShortcuts(
  entries: readonly ShortcutEntry[],
  query: string,
  category: ShortcutCategory
): ShortcutEntry[] {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    const matchesCategory = category === 'all' || entry.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    const haystack = `${entry.action} ${entry.description} ${entry.keys.join(' ')} ${entry.categoryLabel}`.toLowerCase();
    return haystack.includes(normalized);
  });
}

/* ---------------- Validation Helpers ---------------- */

export function validateEmailAddress(raw: string): { valid: boolean; email: string; error: string | null } {
  const email = raw.trim();
  if (!email) {
    return { valid: false, email, error: 'Enter your work email address.' };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(email)) {
    return { valid: false, email, error: 'Enter a valid email address (e.g. alex@company.com).' };
  }
  return { valid: true, email, error: null };
}
