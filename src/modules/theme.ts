export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'chronos-grid-theme';

export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Resolves the initial theme mode. Defaults to Deep Graphite ('dark')
 * unless 'light' was explicitly persisted by the user.
 */
export function resolveInitialTheme(storage?: ThemeStorage | null): ThemeMode {
  if (!storage) {
    return 'dark';
  }
  try {
    const saved = storage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    return 'dark';
  }
  return 'dark';
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function persistTheme(mode: ThemeMode, storage?: ThemeStorage | null): void {
  if (!storage) return;
  try {
    storage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore restricted storage environments
  }
}

export function applyThemeToDocument(mode: ThemeMode, doc?: Document): void {
  const targetDoc = doc ?? (typeof document !== 'undefined' ? document : undefined);
  if (!targetDoc) return;
  const root = targetDoc.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.dataset.theme = mode;
}
