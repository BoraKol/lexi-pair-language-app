import { useCallback, useEffect, useState } from 'react';
import {
  THEME_STORAGE_KEY,
  getNextTheme,
  resolveInitialTheme,
  type ThemeMode,
} from '../../domain/engine/theme';
import { appServices } from '../services/appContainer';

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
}

export function useTheme(): { theme: ThemeMode; toggleTheme: () => void } {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    resolveInitialTheme(appServices.kv.getItem(THEME_STORAGE_KEY))
  );

  useEffect(() => {
    applyThemeToDocument(theme);
    appServices.kv.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => getNextTheme(prev));
  }, []);

  return { theme, toggleTheme };
}
