import { memo } from 'react';
import { LANG_CODES } from '../../../domain/constants/language';
import type { GoalPatch, LangCode, UiLang, UserState } from '../../../domain/types/language';
import { GOAL_LABELS, LANGUAGE_META } from '../../i18n/uiCopy';

interface TargetLanguageBarProps {
  uiLang: UiLang;
  user: Pick<UserState, 'targetLang' | 'level' | 'goal' | 'isDemo'>;
  onSelectTargetLang: (patch: GoalPatch) => void;
  onOpenProfile?: () => void;
}

export const TargetLanguageBar = memo(function TargetLanguageBar({
  uiLang,
  user,
  onSelectTargetLang,
  onOpenProfile,
}: TargetLanguageBarProps) {
  return (
    <div className="border-b border-[#E7E5E0] bg-white/90 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3 py-2 sm:px-8">
        <div className="flex items-center gap-2 text-xs text-[#4B5563] min-w-0 max-w-full">
          <span className="hidden sm:inline font-medium whitespace-nowrap">
            {uiLang === 'tr' ? 'Hedef Dil:' : 'Focus:'}
          </span>
          <div
            role="group"
            aria-label={uiLang === 'tr' ? 'Hedef dil değiştir' : 'Switch target language'}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
          >
            {LANG_CODES.map((code: LangCode) => {
              const active = user.targetLang === code;
              const meta = LANGUAGE_META[code];
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectTargetLang({ targetLang: code })}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#0F766E] bg-[#0F766E] text-white shadow-xs'
                      : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#4B5563] hover:border-[#0F766E]/40 hover:text-[#111827]'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-bold tracking-wider ${
                      active ? 'text-white/85' : 'text-[#0F766E]'
                    }`}
                  >
                    {meta.shortCode}
                  </span>
                  <span>{meta.nativeName}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-1 text-xs text-[#4B5563] hover:border-[#E7E5E0] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors tabular-nums whitespace-nowrap cursor-pointer"
        >
          <span className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
            {user.level}
          </span>
          <span aria-hidden="true">·</span>
          <span>{GOAL_LABELS[user.goal][uiLang]}</span>
          {user.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#D97706]">
                {uiLang === 'tr' ? 'Misafir' : 'Guest'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
});
