import { STORAGE_KEYS } from '../constants/language';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = STORAGE_KEYS.theme;

export function resolveInitialTheme(storedValue: string | null | undefined): ThemeMode {
  if (storedValue === 'dark') return 'dark';
  return 'light';
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
