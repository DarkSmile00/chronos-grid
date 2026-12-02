import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Check,
  Clock,
  Command,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  WORKSPACE_TABS,
  getTabElementIds,
  resolveNextTabFromKey,
  type WorkspaceTabId,
} from '../modules/tabs';
import {
  INITIAL_SPRINT_TASKS,
  TIMELINE_MILESTONES,
  TIMELINE_WEEKS,
  TIMER_PRESETS,
  SHORTCUT_DIRECTORY,
  addSprintTask,
  computeTimerProgress,
  cycleTaskStatus,
  filterShortcuts,
  filterTimelineMilestones,
  formatTimerSeconds,
  getSprintStats,
  toggleTaskCompletion,
  type ShortcutCategory,
  type SprintTask,
  type TaskPriority,
  type TaskStatus,
  type TimelineTrack,
  type TimerPresetId,
} from '../modules/workspace';

import { formatCapturedKey, isEditableElement } from '../modules/shortcuts';

interface WorkspaceShowcaseProps {
  activeTab: WorkspaceTabId;
  modalOpen: boolean;
  onTabChange: (tab: WorkspaceTabId) => void;
  onOpenCommandPalette: () => void;
  onRunShortcut: (shortcutId: string) => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  in_progress: 'In Progress',
  done: 'Done',
};

export function WorkspaceShowcase({
  activeTab,
  modalOpen,
  onTabChange,
  onOpenCommandPalette,
  onRunShortcut,
}: WorkspaceShowcaseProps) {
  const tablistRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<WorkspaceTabId, HTMLButtonElement | null>>({
    sprint: null,
    timeline: null,
    focus: null,
    shortcuts: null,
  });
  const [indicator, setIndicator] = useState<{ left: number; width: number; top: number; ready: boolean }>({
    left: 0,
    width: 0,
    top: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const container = tablistRef.current;
      const activeEl = tabRefs.current[activeTab];
      if (!container || !activeEl) return;
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        top: activeEl.offsetTop + activeEl.offsetHeight - 2,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeTab]);

  // Keep keyboard focus aligned when switching tabs via global shortcuts while focus is in the tablist
  useEffect(() => {
    const container = tablistRef.current;
    const activeEl = tabRefs.current[activeTab];
    if (!container || !activeEl) return;
    const focused = document.activeElement;
    if (focused && container.contains(focused) && focused !== activeEl) {
      activeEl.focus({ preventScroll: true });
    }
  }, [activeTab]);

  // Sprint Board state
  const [tasks, setTasks] = useState<SprintTask[]>(() => [...INITIAL_SPRINT_TASKS]);
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('P1');
  const [taskError, setTaskError] = useState<string | null>(null);

  // Timeline View state
  const [trackFilter, setTrackFilter] = useState<TimelineTrack>('all');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(TIMELINE_MILESTONES[1].id);

  // Focus Timer state
  const [presetId, setPresetId] = useState<TimerPresetId>('focus');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(TIMER_PRESETS[0].seconds);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [linkedTaskId, setLinkedTaskId] = useState<string>(INITIAL_SPRINT_TASKS[1].id);
  const [completedSessions, setCompletedSessions] = useState<number>(3);

  // Shortcuts Directory state
  const [shortcutQuery, setShortcutQuery] = useState('');
  const [shortcutCategory, setShortcutCategory] = useState<ShortcutCategory>('all');
  const [lastKeyPressed, setLastKeyPressed] = useState<string>('⌘ + K');

  const activePreset = useMemo(
    () => TIMER_PRESETS.find((p) => p.id === presetId) ?? TIMER_PRESETS[0],
    [presetId]
  );

  // Focus timer countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    const intervalId = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setCompletedSessions((count) => count + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [timerRunning]);

  // Focus timer Space (start/pause) & R (reset) keyboard shortcuts
  useEffect(() => {
    if (activeTab !== 'focus' || modalOpen) return;
    const handleTimerKey = (event: globalThis.KeyboardEvent) => {
      if (isEditableElement(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === 'r' || event.code === 'KeyR') {
        event.preventDefault();
        setTimerRunning(false);
        setRemainingSeconds(activePreset.seconds);
        return;
      }

      if (event.code === 'Space' || event.key === ' ') {
        const target = event.target as HTMLElement | null;
        // Let non-tab action buttons (e.g., Reset, Presets, Start/Pause) handle their own native Space activation
        // so we don't double-toggle, while clicking the "Focus Timer" tab itself still allows Space to start/pause.
        const isActionButton =
          target &&
          target.tagName === 'BUTTON' &&
          target.getAttribute('role') !== 'tab';
        if (isActionButton) {
          return;
        }
        event.preventDefault();
        setTimerRunning((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleTimerKey);
    return () => window.removeEventListener('keydown', handleTimerKey);
  }, [activeTab, modalOpen, activePreset.seconds]);

  // Capture keystrokes for live key feedback when viewing Shortcuts tab
  useEffect(() => {
    if (activeTab !== 'shortcuts') return;
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (isEditableElement(event.target)) return;
      const formatted = formatCapturedKey(event);
      if (formatted) {
        setLastKeyPressed(formatted);
      }
    };
    window.addEventListener('keydown', handleKey, { capture: true });
    return () => window.removeEventListener('keydown', handleKey, { capture: true });
  }, [activeTab]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentId: WorkspaceTabId) => {
    const nextId = resolveNextTabFromKey(currentId, event.key);
    if (!nextId) return;
    event.preventDefault();
    onTabChange(nextId);
    tabRefs.current[nextId]?.focus();
  };

  const handleAddTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = addSprintTask(tasks, newTaskTitle, newTaskPriority);
    if (result.error) {
      setTaskError(result.error);
      return;
    }
    setTasks(result.tasks);
    setNewTaskTitle('');
    setTaskError(null);
    if (statusFilter === 'done') {
      setStatusFilter('all');
    }
  };

  const handleSelectPreset = (nextPresetId: TimerPresetId) => {
    const preset = TIMER_PRESETS.find((p) => p.id === nextPresetId) ?? TIMER_PRESETS[0];
    setPresetId(nextPresetId);
    setRemainingSeconds(preset.seconds);
    setTimerRunning(false);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setRemainingSeconds(activePreset.seconds);
  };

  const sprintStats = useMemo(() => getSprintStats(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => (statusFilter === 'all' ? tasks : tasks.filter((t) => t.status === statusFilter)),
    [tasks, statusFilter]
  );

  const visibleMilestones = useMemo(
    () => filterTimelineMilestones(TIMELINE_MILESTONES, trackFilter),
    [trackFilter]
  );
  const activeMilestone = useMemo(
    () =>
      visibleMilestones.find((m) => m.id === selectedMilestoneId) ??
      visibleMilestones[0] ??
      TIMELINE_MILESTONES[0],
    [visibleMilestones, selectedMilestoneId]
  );

  const visibleShortcuts = useMemo(
    () => filterShortcuts(SHORTCUT_DIRECTORY, shortcutQuery, shortcutCategory),
    [shortcutQuery, shortcutCategory]
  );

  const timerProgress = computeTimerProgress(remainingSeconds, activePreset.seconds);
  const linkedTask = tasks.find((t) => t.id === linkedTaskId) ?? tasks[0];

  const activeTabMeta = WORKSPACE_TABS.find((t) => t.id === activeTab) ?? WORKSPACE_TABS[0];

  return (
    <div
      id="workspace"
      className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111115]"
    >
      {/* Top window bar + interactive ARIA tablist */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-zinc-200 dark:border-zinc-800">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Chronos Grid Workspace Views"
          className="relative grid grid-cols-2 sm:flex sm:items-stretch divide-x divide-y sm:divide-y-0 divide-zinc-200 dark:divide-zinc-800 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800"
        >
          {WORKSPACE_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            const { tabId, panelId } = getTabElementIds(tab.id);
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={tabId}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onTabChange(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                className={`relative flex items-center justify-between sm:justify-start gap-2.5 px-4 sm:px-5 py-3.5 text-left text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'text-zinc-950 dark:text-zinc-50 bg-zinc-50 dark:bg-[#17171c]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-50/70 dark:hover:bg-[#15151a]'
                }`}
              >
                <span>{tab.label}</span>
                <kbd className="hidden sm:inline-block font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                  {tab.shortcut}
                </kbd>
              </button>
            );
          })}
          {indicator.ready && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
                width: `${indicator.width}px`,
              }}
              className="pointer-events-none absolute left-0 top-0 h-[2px] bg-[#f97316] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
            />
          )}
        </div>

        {/* Utility right meta + Command Palette trigger */}
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="truncate font-mono text-[11px]">
            Cycle 24 · {activeTabMeta.shortLabel}
          </span>
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Command className="h-3 w-3" aria-hidden="true" />
            <span>K</span>
          </button>
        </div>
      </div>

      {/* Sub-header context strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#0d0d10] px-4 sm:px-6 py-3">
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          {activeTabMeta.summary}
        </p>
        <div className="flex items-center gap-3 font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
          <span>{sprintStats.done}/{sprintStats.total} done</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#f97316] font-medium">{sprintStats.percentComplete}% velocity</span>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[430px]">
        {/* TAB 1: SPRINT BOARD */}
        {activeTab === 'sprint' && (
          <div
            id={getTabElementIds('sprint').panelId}
            role="tabpanel"
            aria-labelledby={getTabElementIds('sprint').tabId}
            className="divide-y divide-zinc-200 dark:divide-zinc-800"
          >
            {/* Board toolbar: filter + quick add */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 dark:divide-zinc-800">
              <div className="lg:col-span-5 flex flex-wrap items-center gap-1.5 px-4 sm:px-6 py-3">
                {(['all', 'backlog', 'in_progress', 'done'] as const).map((status) => {
                  const active = statusFilter === status;
                  const count =
                    status === 'all'
                      ? sprintStats.total
                      : status === 'backlog'
                      ? sprintStats.backlog
                      : status === 'in_progress'
                      ? sprintStats.inProgress
                      : sprintStats.done;
                  const label = status === 'all' ? 'All' : STATUS_LABELS[status];
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(status)}
                      className={`px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      {label}{' '}
                      <span className="font-mono opacity-75 tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={handleAddTask}
                className="lg:col-span-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 px-4 sm:px-6 py-3"
                noValidate
              >
                <label htmlFor="sprint-new-task" className="sr-only">
                  Add new sprint task
                </label>
                <input
                  id="sprint-new-task"
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => {
                    setNewTaskTitle(e.target.value);
                    if (taskError) setTaskError(null);
                  }}
                  placeholder="Add deliverable to Cycle 24..."
                  className="min-w-0 flex-1 border border-zinc-200 dark:border-zinc-800 bg-[#fafafa] dark:bg-[#0a0a0c] px-3 py-1.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                />
                <div className="flex items-center gap-2">
                  <label htmlFor="sprint-priority" className="sr-only">
                    Priority
                  </label>
                  <select
                    id="sprint-priority"
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                    className="border border-zinc-200 dark:border-zinc-800 bg-[#fafafa] dark:bg-[#0a0a0c] px-2.5 py-1.5 font-mono text-xs text-zinc-700 dark:text-zinc-300"
                  >
                    <option value="P0">P0</option>
                    <option value="P1">P1</option>
                    <option value="P2">P2</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 bg-[#f97316] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#ea580c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Task</span>
                  </button>
                </div>
              </form>
            </div>

            {taskError && (
              <div
                role="alert"
                className="bg-red-500/10 px-4 sm:px-6 py-2 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {taskError}
              </div>
            )}

            {/* Task rows */}
            {visibleTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  No tasks match the selected status filter.
                </p>
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-[#f97316] cursor-pointer"
                >
                  Show All Tasks
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800" aria-label="Sprint tasks">
                {visibleTasks.map((task) => {
                  const isDone = task.status === 'done';
                  return (
                    <li
                      key={task.id}
                      className="grid grid-cols-12 items-center gap-3 px-4 sm:px-6 py-3.5 hover:bg-zinc-50 dark:hover:bg-[#16161b] transition-colors"
                    >
                      <div className="col-span-12 sm:col-span-7 flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          aria-label={`Mark "${task.title}" as ${isDone ? 'incomplete' : 'done'}`}
                          onClick={() => setTasks((prev) => toggleTaskCompletion(prev, task.id))}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                            isDone
                              ? 'border-[#f97316] bg-[#f97316] text-white'
                              : 'border-zinc-300 dark:border-zinc-700 bg-transparent hover:border-[#f97316]'
                          }`}
                        >
                          {isDone && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </button>
                        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 shrink-0 tabular-nums">
                          {task.code}
                        </span>
                        <span
                          className={`truncate text-sm ${
                            isDone
                              ? 'line-through text-zinc-400 dark:text-zinc-500'
                              : 'font-medium text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>

                      <div className="col-span-12 sm:col-span-5 flex items-center justify-between sm:justify-end gap-4 pl-8 sm:pl-0 text-xs">
                        <button
                          type="button"
                          onClick={() => setTasks((prev) => cycleTaskStatus(prev, task.id))}
                          aria-label={`Advance status for ${task.code} (currently ${STATUS_LABELS[task.status]})`}
                          className={`font-mono text-[11px] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap shrink-0 ${
                            task.status === 'done'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : task.status === 'in_progress'
                              ? 'text-[#f97316]'
                              : 'text-zinc-500 dark:text-zinc-400'
                          }`}
                        >
                          {STATUS_LABELS[task.status]}
                        </button>
                        <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
                          {task.priority}
                        </span>
                        <span className="hidden md:inline text-zinc-500 dark:text-zinc-400 truncate max-w-[110px]">
                          {task.owner}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
                          {task.estimate}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* TAB 2: TIMELINE VIEW */}
        {activeTab === 'timeline' && (
          <div
            id={getTabElementIds('timeline').panelId}
            role="tabpanel"
            aria-labelledby={getTabElementIds('timeline').tabId}
            className="divide-y divide-zinc-200 dark:divide-zinc-800"
          >
            {/* Track filter strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All Streams' },
                    { id: 'core', label: 'Core Engine' },
                    { id: 'sync', label: 'Sync Layer' },
                    { id: 'ui', label: 'Client UI' },
                  ] as const
                ).map((item) => {
                  const active = trackFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTrackFilter(item.id)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {visibleMilestones.length} active milestones · Q4 Window
              </span>
            </div>

            {/* Responsive Timeline Grid */}
            <div className="overflow-x-auto">
              <div className="min-w-[640px]">
                {/* Header week scale */}
                <div className="grid grid-cols-12 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#0d0d10] font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  <div className="col-span-4 px-4 sm:px-6 py-2.5 border-r border-zinc-200 dark:border-zinc-800">
                    Milestone Stream
                  </div>
                  <div className="col-span-8 grid grid-cols-6 divide-x divide-zinc-200 dark:divide-zinc-800">
                    {TIMELINE_WEEKS.map((week) => (
                      <div key={week} className="px-2 py-2.5 text-center tabular-nums">
                        {week}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Milestone rows */}
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {visibleMilestones.map((ms) => {
                    const isSelected = activeMilestone.id === ms.id;
                    const leftPercent = ((ms.startWeek - 1) / 6) * 100;
                    const widthPercent = (ms.spanWeeks / 6) * 100;
                    return (
                      <button
                        key={ms.id}
                        type="button"
                        onClick={() => setSelectedMilestoneId(ms.id)}
                        className={`grid w-full grid-cols-12 items-center text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-50 dark:bg-[#17171d]'
                            : 'hover:bg-zinc-50/60 dark:hover:bg-[#141419]'
                        }`}
                      >
                        <div className="col-span-4 flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 border-r border-zinc-200 dark:border-zinc-800">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] text-[#f97316]">{ms.code}</span>
                              <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {ms.title}
                              </span>
                            </div>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">
                              {ms.trackLabel} · {ms.owner}
                            </span>
                          </div>
                        </div>

                        <div className="col-span-8 relative h-12 flex items-center px-1">
                          <div className="absolute inset-0 grid grid-cols-6 divide-x divide-zinc-200/70 dark:divide-zinc-800/70 pointer-events-none">
                            {TIMELINE_WEEKS.map((w) => (
                              <span key={w} />
                            ))}
                          </div>
                          <div
                            style={{
                              marginLeft: `${leftPercent}%`,
                              width: `${widthPercent}%`,
                            }}
                            className={`relative z-10 flex h-7 items-center justify-between overflow-hidden border px-2.5 font-mono text-[11px] tabular-nums transition-colors ${
                              isSelected
                                ? 'border-[#f97316] bg-[#f97316]/15 text-zinc-950 dark:text-zinc-50'
                                : 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
                            }`}
                          >
                            <span
                              style={{ width: `${ms.progress}%` }}
                              className="absolute inset-y-0 left-0 bg-[#f97316]/20 pointer-events-none"
                              aria-hidden="true"
                            />
                            <span className="relative truncate">{ms.code}</span>
                            <span className="relative">{ms.progress}%</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Selected milestone inspector */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-zinc-50/70 dark:bg-[#0d0d10] px-4 sm:px-6 py-4">
              <div className="md:col-span-8">
                <p className="font-mono text-xs text-[#f97316]">
                  Selected Deliverable · {activeMilestone.code} ({activeMilestone.trackLabel})
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {activeMilestone.title}
                </p>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {activeMilestone.deliverable}
                </p>
              </div>
              <div className="md:col-span-4 flex md:flex-col justify-between md:items-end font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                <span>Lead: {activeMilestone.owner}</span>
                <span>
                  Window: W{43 + activeMilestone.startWeek} – W
                  {43 + activeMilestone.startWeek + activeMilestone.spanWeeks - 1} ·{' '}
                  {activeMilestone.progress}% complete
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FOCUS TIMER */}
        {activeTab === 'focus' && (
          <div
            id={getTabElementIds('focus').panelId}
            role="tabpanel"
            aria-labelledby={getTabElementIds('focus').tabId}
            className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 dark:divide-zinc-800"
          >
            {/* Primary Countdown Display */}
            <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {TIMER_PRESETS.map((preset) => {
                    const active = preset.id === presetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                        }`}
                      >
                        {preset.label} · {preset.minutes}m
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {timerRunning ? 'Running' : 'Paused'}
                </span>
              </div>

              <div className="my-10">
                <div
                  data-testid="focus-timer-display"
                  aria-live="off"
                  className="font-mono text-6xl sm:text-7xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums"
                >
                  {formatTimerSeconds(remainingSeconds)}
                </div>
                <div className="mt-5 h-1.5 w-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    style={{ width: `${timerProgress}%` }}
                    className="h-full bg-[#f97316] transition-all duration-300"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  <span>{activePreset.label}</span>
                  <span>{timerProgress}% elapsed</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTimerRunning((prev) => !prev)}
                  className="inline-flex items-center gap-2 bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ea580c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {timerRunning ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause Timer</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Start Timer</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  className="inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:border-zinc-500 dark:hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Bound Sprint Task Selector & Session Summary */}
            <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 bg-zinc-50/50 dark:bg-[#0d0d10]">
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    Active Focus Target
                  </span>
                  <span className="font-mono tabular-nums">{completedSessions} blocks today</span>
                </div>

                <label htmlFor="focus-task-select" className="sr-only">
                  Select sprint task for focus session
                </label>
                <select
                  id="focus-task-select"
                  value={linkedTask?.id ?? ''}
                  onChange={(e) => setLinkedTaskId(e.target.value)}
                  className="mt-3 w-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111115] px-3 py-2.5 text-sm text-zinc-900 dark:text-zinc-100"
                >
                  {tasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.code} — {task.title}
                    </option>
                  ))}
                </select>

                {linkedTask && (
                  <div className="mt-5 space-y-2 border-t border-zinc-200 dark:border-zinc-800 pt-4 text-xs">
                    <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                      <span>Assigned Owner</span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {linkedTask.owner}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                      <span>Priority / Estimate</span>
                      <span className="font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {linkedTask.priority} · {linkedTask.estimate}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                      <span>Current Status</span>
                      <span className="font-mono text-[#f97316]">
                        {STATUS_LABELS[linkedTask.status]}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-zinc-200 dark:border-zinc-800 pt-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#f97316]" aria-hidden="true" />
                  Notifications muted while active
                </span>
                <span className="font-mono tabular-nums">0 distractions</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: KEYBOARD SHORTCUTS */}
        {activeTab === 'shortcuts' && (
          <div
            id={getTabElementIds('shortcuts').panelId}
            role="tabpanel"
            aria-labelledby={getTabElementIds('shortcuts').tabId}
            className="divide-y divide-zinc-200 dark:divide-zinc-800"
          >
            {/* Search & Category Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 sm:px-6 py-3.5">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                  aria-hidden="true"
                />
                <label htmlFor="shortcut-filter-input" className="sr-only">
                  Filter keyboard shortcuts
                </label>
                <input
                  id="shortcut-filter-input"
                  type="search"
                  value={shortcutQuery}
                  onChange={(e) => setShortcutQuery(e.target.value)}
                  placeholder="Filter shortcuts by action or key..."
                  className="w-full border border-zinc-200 dark:border-zinc-800 bg-[#fafafa] dark:bg-[#0a0a0c] py-1.5 pl-9 pr-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'navigation', label: 'Navigation' },
                    { id: 'workspace', label: 'Workspace' },
                    { id: 'timer', label: 'Timer' },
                  ] as const
                ).map((cat) => {
                  const active = shortcutCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setShortcutCategory(cat.id)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shortcuts Grid */}
            {visibleShortcuts.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  No keyboard shortcuts match &ldquo;{shortcutQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShortcutQuery('');
                    setShortcutCategory('all');
                  }}
                  className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-[#f97316] cursor-pointer"
                >
                  Clear Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-zinc-200 dark:bg-zinc-800">
                {visibleShortcuts.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onRunShortcut(entry.id)}
                    className="flex w-full items-start justify-between gap-4 bg-white dark:bg-[#111115] hover:bg-zinc-50 dark:hover:bg-[#16161c] px-4 sm:px-6 py-3.5 text-left transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {entry.action}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {entry.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 pt-0.5">
                      {entry.keys.map((k, idx) => (
                        <kbd
                          key={`${entry.id}-${k}-${idx}`}
                          className="inline-flex min-w-[26px] items-center justify-center border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#0a0a0c] px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-800 dark:text-zinc-200"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Live Keystroke Capture Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50/70 dark:bg-[#0d0d10] px-4 sm:px-6 py-3 text-xs">
              <span className="text-zinc-600 dark:text-zinc-400">
                Press any key combination to verify low-latency capture, or open the Command Palette directly.
              </span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-zinc-500 dark:text-zinc-400">
                  Last captured:{' '}
                  <strong className="font-semibold text-[#f97316]">{lastKeyPressed}</strong>
                </span>
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 font-mono text-[11px] text-zinc-800 dark:text-zinc-200 hover:border-[#f97316] cursor-pointer whitespace-nowrap"
                >
                  Try ⌘K
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
