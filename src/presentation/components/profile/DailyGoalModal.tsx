import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Clock, Target, X } from 'lucide-react';
import { useEscapeKey } from '../../../application/hooks/useEscapeKey';
import { EASE_OUT_EXPO } from '../../../domain/constants/language';
import {
  DAILY_GOAL_OPTIONS,
  calculateDailyGoalProgress,
} from '../../../domain/engine/analyticsEngine';
import type { DailyGoalMinutes, StudyActivityEntry, UiLang } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';
import { ProgressRing } from '../common/ProgressRing';

interface DailyGoalModalProps {
  isOpen: boolean;
  uiLang: UiLang;
  currentGoalMinutes: DailyGoalMinutes;
  studyLog: StudyActivityEntry[];
  onClose: () => void;
  onSave: (minutes: DailyGoalMinutes) => void;
}

function DailyGoalModalDialog({
  uiLang,
  currentGoalMinutes,
  studyLog,
  onClose,
  onSave,
}: Omit<DailyGoalModalProps, 'isOpen'>) {
  const [selected, setSelected] = useState<DailyGoalMinutes>(currentGoalMinutes);
  const reducedMotion = useReducedMotion();
  const copy = UI_COPY[uiLang].profile;
  const cancelLabel = UI_COPY[uiLang].practice.cancel;

  useEscapeKey(true, onClose);

  const previewProgress = calculateDailyGoalProgress(studyLog, selected);

  const optionMeta: Record<DailyGoalMinutes, { title: string; desc: string }> = {
    10: { title: copy.dailyGoalLightTitle, desc: copy.dailyGoalLightDesc },
    20: { title: copy.dailyGoalSteadyTitle, desc: copy.dailyGoalSteadyDesc },
    30: { title: copy.dailyGoalDeepTitle, desc: copy.dailyGoalDeepDesc },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-goal-modal-title"
      data-testid="daily-goal-modal"
    >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111827]/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [...EASE_OUT_EXPO] }}
            className="studio-scroll relative z-10 w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E7E5E0] pb-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] text-[#0F766E]">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="daily-goal-modal-title"
                    className="font-serif text-xl font-semibold text-[#111827]"
                  >
                    {copy.dailyGoalModalTitle}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    {copy.dailyGoalModalSubtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={cancelLabel}
                className="rounded-lg p-1.5 text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-4">
              <div>
                <p className="text-xs font-semibold text-[#4B5563]">
                  {copy.dailyGoalTodayProgress}
                </p>
                <p className="mt-1 font-sans text-2xl font-bold tracking-tight text-[#111827] tabular-nums">
                  {previewProgress.minutesToday}
                  <span className="text-sm font-medium text-[#4B5563]">
                    {' '}
                    / {previewProgress.targetMinutes} {copy.minutesShort}
                  </span>
                </p>
                <p
                  className={`mt-1 text-xs font-medium tabular-nums ${
                    previewProgress.goalReached ? 'text-[#047857]' : 'text-[#4B5563]'
                  }`}
                >
                  {previewProgress.goalReached
                    ? copy.dailyGoalCompletedBadge
                    : `${previewProgress.remainingMinutes} ${copy.dailyGoalMinutesLeft}`}
                </p>
              </div>

              <ProgressRing
                percentage={previewProgress.percentage}
                size={68}
                strokeWidth={6}
                color={
                  previewProgress.goalReached
                    ? 'var(--tint-success-text)'
                    : 'var(--accent-teal-text)'
                }
                label={
                  uiLang === 'tr'
                    ? `%${previewProgress.percentage}`
                    : `${previewProgress.percentage}%`
                }
              />
            </div>

            <div
              className="mt-5 space-y-2.5"
              role="radiogroup"
              aria-label={copy.dailyGoalModalTitle}
            >
              {DAILY_GOAL_OPTIONS.map((mins) => {
                const active = selected === mins;
                const meta = optionMeta[mins];
                return (
                  <button
                    key={mins}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`daily-goal-option-${mins}`}
                    onClick={() => setSelected(mins)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0F766E] bg-[#ECFDF5] text-[#111827]'
                        : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#111827] hover:border-[#0F766E]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-sans text-xs font-bold tabular-nums ${
                          active
                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                            : 'border-[#E7E5E0] bg-white text-[#111827]'
                        }`}
                      >
                        {mins}
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-[#111827] tabular-nums">
                          <span>
                            {mins} {copy.minutesShort}
                          </span>
                          <span aria-hidden="true" className="text-[#9CA3AF]">
                            ·
                          </span>
                          <span>{meta.title}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-[#4B5563]">{meta.desc}</p>
                      </div>
                    </div>

                    {active ? (
                      <Check className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                    ) : (
                      <Clock className="h-4 w-4 shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E7E5E0] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-lg border border-[#E7E5E0] bg-white px-4 py-2 text-xs font-semibold text-[#4B5563] hover:text-[#111827] transition-colors whitespace-nowrap cursor-pointer"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                data-testid="save-daily-goal-btn"
                onClick={() => {
                  onSave(selected);
                  onClose();
                }}
                className="min-h-[40px] rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap cursor-pointer"
              >
                {copy.dailyGoalSave}
              </button>
            </div>
          </motion.div>
        </div>
  );
}

export function DailyGoalModal({ isOpen, ...rest }: DailyGoalModalProps) {
  return <AnimatePresence>{isOpen && <DailyGoalModalDialog {...rest} />}</AnimatePresence>;
}
