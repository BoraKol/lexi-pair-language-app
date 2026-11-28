import { memo } from 'react';
import { LANG_CODES } from '../../../domain/constants/language';
import type { GoalPatch, LangCode, UiLang, UserState } from '../../../domain/types/language';
import { GOAL_LABELS, LANGUAGE_META } from '../../i18n/uiCopy';

interface TargetLanguageBarProps {
  uiLang: UiLang;
  user: Pick<UserState, 'targetLang' | 'level' | 'goal' | 'isDemo'>;
  onSelectTargetLang: (patch: GoalPatch) => void;
}

export const TargetLanguageBar = memo(function TargetLanguageBar({
  uiLang,
  user,
  onSelectTargetLang,
}: TargetLanguageBarProps) {
  return (
    <div className="border-b border-[#E7E5E0] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:px-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563] min-w-0">
          <span className="font-medium whitespace-nowrap">
            {uiLang === 'tr' ? 'Aktif Hedef Dil:' : 'Active Target Language:'}
          </span>
          <div
            role="group"
            aria-label={uiLang === 'tr' ? 'Hedef dil değiştir' : 'Switch target language'}
            className="flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {LANG_CODES.map((code: LangCode) => {
              const active = user.targetLang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectTargetLang({ targetLang: code })}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#FAF9F6] text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {LANGUAGE_META[code].nativeName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-[#4B5563] tabular-nums whitespace-nowrap">
          <span>{user.level}</span>
          <span aria-hidden="true"> · </span>
          <span>{GOAL_LABELS[user.goal][uiLang]}</span>
          {user.isDemo && (
            <>
              <span aria-hidden="true"> · </span>
              <span className="font-semibold text-[#D97706]">
                {uiLang === 'tr' ? 'Misafir' : 'Guest'}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
});
