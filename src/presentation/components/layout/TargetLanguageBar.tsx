import { memo } from 'react';
import { LogOut } from 'lucide-react';
import { LANG_CODES } from '../../../domain/constants/language';
import type { GoalPatch, LangCode, UiLang, UserState } from '../../../domain/types/language';
import { GOAL_LABELS, LANGUAGE_META, UI_COPY } from '../../i18n/uiCopy';

interface TargetLanguageBarProps {
  uiLang: UiLang;
  user: Pick<UserState, 'targetLang' | 'level' | 'goal' | 'isDemo' | 'isAuthenticated'>;
  onSelectTargetLang: (patch: GoalPatch) => void;
  onOpenProfile?: () => void;
  onExitDemo?: () => void;
}

export const TargetLanguageBar = memo(function TargetLanguageBar({
  uiLang,
  user,
  onSelectTargetLang,
  onOpenProfile,
  onExitDemo,
}: TargetLanguageBarProps) {
  const navCopy = UI_COPY[uiLang].nav;
  const isGuestMode = user.isDemo && !user.isAuthenticated;

  return (
    <div className="border-b border-[#E7E5E0] bg-white/90 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-3 py-2 sm:px-8">
        <div className="flex items-center gap-2 text-xs text-[#4B5563] min-w-0 flex-1">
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

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-1 text-xs text-[#4B5563] hover:border-[#E7E5E0] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors tabular-nums whitespace-nowrap cursor-pointer"
          >
            <span className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
              {user.level}
            </span>
            <span aria-hidden="true">·</span>
            <span>{GOAL_LABELS[user.goal][uiLang]}</span>
          </button>

          {isGuestMode && onExitDemo && (
            <button
              type="button"
              data-testid="exit-demo-btn"
              onClick={onExitDemo}
              title={
                uiLang === 'tr'
                  ? 'Tanıtım sayfasına dön (ilerlemen bu cihazda saklanır)'
                  : 'Return to landing page (progress stays saved on this device)'
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-semibold text-[#B45309] hover:border-[#D97706] hover:bg-[#FEF3C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">{navCopy.guestMode}</span>
              <span aria-hidden="true" className="hidden sm:inline opacity-50">
                ·
              </span>
              <LogOut className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{navCopy.exitDemo}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
});
