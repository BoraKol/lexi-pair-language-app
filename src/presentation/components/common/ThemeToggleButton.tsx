import { memo } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../../../domain/engine/theme';
import type { UiLang } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';

interface ThemeToggleButtonProps {
  theme: ThemeMode;
  uiLang: UiLang;
  onToggle: () => void;
}

export const ThemeToggleButton = memo(function ThemeToggleButton({
  theme,
  uiLang,
  onToggle,
}: ThemeToggleButtonProps) {
  const navCopy = UI_COPY[uiLang].nav;
  const label = theme === 'dark' ? navCopy.lightMode : navCopy.darkMode;

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={onToggle}
      aria-pressed={theme === 'dark'}
      aria-label={label}
      title={label}
      className="group inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#E7E5E0] bg-white text-[#4B5563] hover:border-[#0F766E] hover:text-[#111827] transition-colors shrink-0 cursor-pointer"
    >
      {theme === 'dark' ? (
        <Sun
          className="h-4 w-4 text-[#F59E0B] transition-transform duration-300 group-hover:rotate-45"
          aria-hidden="true"
        />
      ) : (
        <Moon
          className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12"
          aria-hidden="true"
        />
      )}
    </button>
  );
});
