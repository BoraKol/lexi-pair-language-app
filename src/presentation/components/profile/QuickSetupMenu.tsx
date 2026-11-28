import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  GraduationCap,
  MessageCircle,
  Plane,
  SlidersHorizontal,
} from 'lucide-react';
import { useEscapeKey } from '../../../application/hooks/useEscapeKey';
import { CEFR_LEVELS } from '../../../domain/constants/language';
import type { CefrLevel, LearningGoal, UiLang } from '../../../domain/types/language';
import { GOAL_LABELS, UI_COPY } from '../../i18n/uiCopy';

interface QuickSetupMenuProps {
  uiLang: UiLang;
  level: CefrLevel;
  goal: LearningGoal;
  onSelectGoal: (goal: LearningGoal) => void;
  onSelectLevel: (level: CefrLevel) => void;
  onOpenFullProfile: () => void;
}

const GOAL_OPTIONS: Array<{
  id: LearningGoal;
  icon: typeof MessageCircle;
  hint: { tr: string; en: string };
}> = [
  { id: 'daily', icon: MessageCircle, hint: { tr: 'Günlük diyaloglar', en: 'Everyday dialogues' } },
  { id: 'career', icon: Briefcase, hint: { tr: 'Toplantı ve iş dili', en: 'Business & career' } },
  { id: 'travel', icon: Plane, hint: { tr: 'Kafe, yön ve ulaşım', en: 'Cafés & getting around' } },
  {
    id: 'academic',
    icon: GraduationCap,
    hint: { tr: 'Gramer ve sınav hazırlığı', en: 'Exam & precision' },
  },
];

export function QuickSetupMenu({
  uiLang,
  level,
  goal,
  onSelectGoal,
  onSelectLevel,
  onOpenFullProfile,
}: QuickSetupMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const copy = UI_COPY[uiLang].nav;

  const closeMenu = useCallback(() => setOpen(false), []);
  useEscapeKey(open, closeMenu);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        data-testid="quick-setup-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${copy.quickSetup}: ${GOAL_LABELS[goal][uiLang]}`}
        title={`${copy.quickSetup}: ${GOAL_LABELS[goal][uiLang]}`}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex h-9 sm:h-8 items-center gap-1.5 rounded-lg border px-2 sm:px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          open
            ? 'border-[#0F766E] bg-[#0F766E] text-white'
            : 'border-[#E7E5E0] bg-white text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E]'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden lg:inline">{copy.quickSetup}</span>
        <ChevronDown
          className={`hidden lg:inline h-3 w-3 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={copy.quickSetup}
          data-testid="quick-setup-panel"
          className="fixed inset-x-4 top-[60px] z-50 max-h-[80dvh] overflow-y-auto rounded-2xl border border-[#E7E5E0] bg-white p-4 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[310px]"
        >
          <div className="border-b border-[#E7E5E0] pb-3">
            <p className="text-xs font-semibold text-[#111827]">{copy.quickSetup}</p>
            <p className="mt-0.5 text-[11px] text-[#4B5563]">{copy.quickSetupHint}</p>
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-[#4B5563]">
              {UI_COPY[uiLang].landing.goalLabel}
            </p>
            <div
              className="mt-2 space-y-1.5"
              role="radiogroup"
              aria-label={UI_COPY[uiLang].landing.goalLabel}
            >
              {GOAL_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = goal === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`quick-goal-${opt.id}`}
                    onClick={() => {
                      onSelectGoal(opt.id);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0F766E] bg-[#ECFDF5] text-[#111827]'
                        : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#111827] hover:border-[#0F766E]/60'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        active
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-white text-[#4B5563] border border-[#E7E5E0]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-[#111827]">
                        {GOAL_LABELS[opt.id][uiLang]}
                      </span>
                      <span className="block text-[11px] text-[#4B5563]">{opt.hint[uiLang]}</span>
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3.5 border-t border-[#E7E5E0] pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#4B5563]">
                {UI_COPY[uiLang].landing.levelLabel}
              </span>
              <div
                role="group"
                aria-label={UI_COPY[uiLang].landing.levelLabel}
                className="flex items-center gap-1 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] p-0.5"
              >
                {CEFR_LEVELS.map((lv) => {
                  const active = level === lv;
                  return (
                    <button
                      key={lv}
                      type="button"
                      data-testid={`quick-level-${lv}`}
                      onClick={() => onSelectLevel(lv)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F766E] text-white'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      {lv}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3 border-t border-[#E7E5E0] pt-2.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenFullProfile();
              }}
              className="inline-flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[11px] font-semibold text-[#0F766E] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
            >
              <span>{copy.allProfileSettings}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
