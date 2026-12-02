import type { WorkspaceTabId } from './tabs';

export interface ShortcutKeyEventLike {
  key: string;
  code?: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

export type ShortcutAction =
  | { type: 'toggle_palette' }
  | { type: 'close_modals' }
  | { type: 'toggle_theme' }
  | { type: 'open_get_started' }
  | { type: 'select_tab'; tab: WorkspaceTabId; scrollToWorkspace: boolean }
  | { type: 'navigate_section'; sectionId: string }
  | { type: 'focus_new_task' }
  | { type: 'start_g_chord' }
  | { type: 'cancel_chord' }
  | { type: 'none' };

export interface ShortcutContext {
  isEditing: boolean;
  modalOpen: boolean;
  pendingChord: 'g' | null;
}

/**
 * Pure keyboard shortcut resolver used by the global listener.
 * Handles Cmd/Ctrl+K, Esc, Shift+T, single-key 1..4 / C / N, and G-chords
 * (G+1..4, G+B, G+P, G+C, G+W) consistently across macOS, Windows, and Linux.
 */
export function resolveGlobalShortcut(
  event: ShortcutKeyEventLike,
  context: ShortcutContext
): ShortcutAction {
  const key = event.key.toLowerCase();
  const code = event.code ?? '';
  const hasPrimaryMod = Boolean(event.metaKey || event.ctrlKey);
  const hasAlt = Boolean(event.altKey);
  const hasShift = Boolean(event.shiftKey);

  // Cmd+K / Ctrl+K works anywhere (including inside inputs)
  if (hasPrimaryMod && !hasAlt && (key === 'k' || code === 'KeyK')) {
    return { type: 'toggle_palette' };
  }

  // Escape always closes open modals or cancels a pending chord
  if (key === 'escape') {
    if (context.modalOpen) {
      return { type: 'close_modals' };
    }
    if (context.pendingChord) {
      return { type: 'cancel_chord' };
    }
    return { type: 'none' };
  }

  // Ignore all other global shortcuts while editing form controls or when a modal is open
  if (context.isEditing || context.modalOpen) {
    return { type: 'none' };
  }

  // Ignore if Cmd/Ctrl/Alt modifiers are held (don't hijack browser shortcuts like Cmd+Shift+T or Ctrl+C)
  if (hasPrimaryMod || hasAlt) {
    return { type: 'none' };
  }

  // Shift + T toggles Light/Dark theme
  if (hasShift && (key === 't' || code === 'KeyT')) {
    return { type: 'toggle_theme' };
  }

  // Ignore pure modifier keys when waiting for chord completion
  if (key === 'shift' || key === 'control' || key === 'meta' || key === 'alt') {
    return { type: 'none' };
  }

  // Resolve second key of "G" chord
  if (context.pendingChord === 'g') {
    if (key === '1' || code === 'Digit1') {
      return { type: 'select_tab', tab: 'sprint', scrollToWorkspace: true };
    }
    if (key === '2' || code === 'Digit2') {
      return { type: 'select_tab', tab: 'timeline', scrollToWorkspace: true };
    }
    if (key === '3' || code === 'Digit3') {
      return { type: 'select_tab', tab: 'focus', scrollToWorkspace: true };
    }
    if (key === '4' || code === 'Digit4') {
      return { type: 'select_tab', tab: 'shortcuts', scrollToWorkspace: true };
    }
    if (key === 'b' || code === 'KeyB') {
      return { type: 'navigate_section', sectionId: 'grid-system' };
    }
    if (key === 'p' || code === 'KeyP') {
      return { type: 'navigate_section', sectionId: 'pricing' };
    }
    if (key === 'c' || code === 'KeyC') {
      return { type: 'navigate_section', sectionId: 'comparison' };
    }
    if (key === 'w' || code === 'KeyW') {
      return { type: 'navigate_section', sectionId: 'waitlist' };
    }
    return { type: 'cancel_chord' };
  }

  // Single-key shortcuts (no Shift modifier)
  if (!hasShift) {
    if (key === 'g' || code === 'KeyG') {
      return { type: 'start_g_chord' };
    }
    if (key === '1' || code === 'Digit1') {
      return { type: 'select_tab', tab: 'sprint', scrollToWorkspace: false };
    }
    if (key === '2' || code === 'Digit2') {
      return { type: 'select_tab', tab: 'timeline', scrollToWorkspace: false };
    }
    if (key === '3' || code === 'Digit3') {
      return { type: 'select_tab', tab: 'focus', scrollToWorkspace: false };
    }
    if (key === '4' || code === 'Digit4') {
      return { type: 'select_tab', tab: 'shortcuts', scrollToWorkspace: false };
    }
    if (key === 'c' || code === 'KeyC') {
      return { type: 'focus_new_task' };
    }
    if (key === 'n' || code === 'KeyN') {
      return { type: 'open_get_started' };
    }
  }

  return { type: 'none' };
}

export function formatCapturedKey(event: ShortcutKeyEventLike): string | null {
  if (['Meta', 'Control', 'Shift', 'Alt'].includes(event.key)) {
    return null;
  }
  const parts: string[] = [];
  if (event.metaKey) parts.push('⌘');
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.shiftKey) parts.push('⇧');
  if (event.altKey) parts.push('⌥');

  let keyName: string;
  if (event.key === ' ' || event.code === 'Space') {
    keyName = 'Space';
  } else if (event.key === 'Escape') {
    keyName = 'Esc';
  } else if (event.key.length === 1) {
    keyName = event.key.toUpperCase();
  } else {
    keyName = event.key;
  }

  parts.push(keyName);
  return parts.join(' + ');
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== 'string') {
    return false;
  }
  const el = target as HTMLElement;
  const tag = el.tagName.toUpperCase();
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    Boolean(el.isContentEditable)
  );
}
