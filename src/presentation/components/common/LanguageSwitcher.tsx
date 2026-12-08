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
      className="inline-flex h-9 sm:h-8 items-center rounded-lg border border-[#E7E5E0] bg-white p-0.5 text-[11px] font-semibold text-[#4B5563] shrink-0"
    >
      <button
        type="button"
        aria-pressed={uiLang === 'tr'}
        onClick={() => onChange('tr')}
        className={`h-full rounded-md px-2 transition-all whitespace-nowrap cursor-pointer ${
          uiLang === 'tr'
            ? 'bg-[#0F766E] text-white shadow-2xs'
            : 'hover:text-[#111827]'
        }`}
      >
        TR
      </button>
      <button
        type="button"
        aria-pressed={uiLang === 'en'}
        onClick={() => onChange('en')}
        className={`h-full rounded-md px-2 transition-all whitespace-nowrap cursor-pointer ${
          uiLang === 'en'
            ? 'bg-[#0F766E] text-white shadow-2xs'
            : 'hover:text-[#111827]'
        }`}
      >
        EN
      </button>
    </div>
  );
});
