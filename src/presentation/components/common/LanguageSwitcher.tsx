import { memo } from 'react';
import type { UiLang } from '../../../domain/types/language';

interface LanguageSwitcherProps {
  uiLang: UiLang;
  onChange: (lang: UiLang) => void;
}

export const LanguageSwitcher = memo(function LanguageSwitcher({
  uiLang,
  onChange,
}: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label={uiLang === 'tr' ? 'Arayüz dili' : 'Interface language'}
      className="flex items-center text-xs font-semibold text-[#4B5563] shrink-0"
    >
      <button
        type="button"
        onClick={() => onChange('tr')}
        className={`px-1.5 py-1.5 transition-colors whitespace-nowrap cursor-pointer ${
          uiLang === 'tr' ? 'text-[#0F766E] underline underline-offset-4' : 'hover:text-[#111827]'
        }`}
      >
        TR
      </button>
      <span aria-hidden="true" className="text-[#D1D5DB]">
        /
      </span>
      <button
        type="button"
        onClick={() => onChange('en')}
        className={`px-1.5 py-1.5 transition-colors whitespace-nowrap cursor-pointer ${
          uiLang === 'en' ? 'text-[#0F766E] underline underline-offset-4' : 'hover:text-[#111827]'
        }`}
      >
        EN
      </button>
    </div>
  );
});
