export type WorkspaceTabId = 'sprint' | 'timeline' | 'focus' | 'shortcuts';

export interface WorkspaceTabDefinition {
  id: WorkspaceTabId;
  label: string;
  shortLabel: string;
  shortcut: string;
  summary: string;
}

export const WORKSPACE_TABS: readonly WorkspaceTabDefinition[] = [
  {
    id: 'sprint',
    label: 'Sprint Board',
    shortLabel: 'Sprint',
    shortcut: '1',
    summary: 'Triage, assign, and complete cycle deliverables with zero page reloads.',
  },
  {
    id: 'timeline',
    label: 'Timeline View',
    shortLabel: 'Timeline',
    shortcut: '2',
    summary: 'Track parallel engineering streams across calendar weeks with clear handoffs.',
  },
  {
    id: 'focus',
    label: 'Focus Timer',
    shortLabel: 'Focus',
    shortcut: '3',
    summary: 'Bind deep-work intervals directly to an active task without context switching.',
  },
  {
    id: 'shortcuts',
    label: 'Keyboard Shortcuts',
    shortLabel: 'Shortcuts',
    shortcut: '4',
    summary: 'Operate every board action, filter, and modal directly from the home row.',
  },
] as const;

export function isWorkspaceTabId(value: string): value is WorkspaceTabId {
  return WORKSPACE_TABS.some((tab) => tab.id === value);
}

export function getTabElementIds(id: WorkspaceTabId): { tabId: string; panelId: string } {
  return {
    tabId: `workspace-tab-${id}`,
    panelId: `workspace-panel-${id}`,
  };
}

/**
 * Computes the next tab ID for WAI-ARIA tablist keyboard navigation.
 */
export function resolveNextTabFromKey(
  currentId: WorkspaceTabId,
  key: string
): WorkspaceTabId | null {
  const currentIndex = WORKSPACE_TABS.findIndex((tab) => tab.id === currentId);
  if (currentIndex === -1) return null;

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return WORKSPACE_TABS[(currentIndex + 1) % WORKSPACE_TABS.length].id;
    case 'ArrowLeft':
    case 'ArrowUp':
      return WORKSPACE_TABS[
        (currentIndex - 1 + WORKSPACE_TABS.length) % WORKSPACE_TABS.length
      ].id;
    case 'Home':
      return WORKSPACE_TABS[0].id;
    case 'End':
      return WORKSPACE_TABS[WORKSPACE_TABS.length - 1].id;
    default:
      return null;
  }
}
