import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, RefreshCw, X } from 'lucide-react';
import type { UiLang } from '../../../domain/types/language';
import type { StaleUnitCandidate } from '../../../domain/engine/quizRefresh';
import { UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';

interface QuizRefreshBannerProps {
  uiLang: UiLang;
  candidate: StaleUnitCandidate;
  queueIndex?: number;
  queueTotal?: number;
  onNextCandidate?: () => void;
  onStartRecap: () => void;
  onDismiss: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function QuizRefreshBanner({
  uiLang,
  candidate,
  queueIndex = 0,
  queueTotal = 1,
  onNextCandidate,
  onStartRecap,
  onDismiss,
}: QuizRefreshBannerProps) {
  const copy = UI_COPY[uiLang].learn;
  const reducedMotion = useReducedMotion();
  const { unit, daysSinceLastVisit } = candidate;

  const langLabel = getLangDisplayName(unit.lang, uiLang);
  const unitLabel = uiLang === 'tr' ? `Ünite 0${unit.order}` : `Unit 0${unit.order}`;

  return (
    <motion.aside
      data-testid="quiz-refresh-banner"
      aria-label={copy.quizRefreshKicker}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.26, ease: EASE_OUT_EXPO }}
      className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FDE68A] bg-white text-[#D97706]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums">
              <span className="font-semibold text-[#B45309]">{copy.quizRefreshKicker}</span>
              <span aria-hidden="true" className="text-[#D97706]/60">
                ·
              </span>
              <span className="font-medium text-[#4B5563]">
                {langLabel} · {unitLabel}
              </span>
              <span aria-hidden="true" className="text-[#D97706]/60">
                ·
              </span>
              <span className="text-[#B45309]">
                {daysSinceLastVisit} {copy.quizRefreshDaysAgo}
              </span>
              {queueTotal > 1 && onNextCandidate && (
                <>
                  <span aria-hidden="true" className="text-[#D97706]/60">
                    ·
                  </span>
                  <button
                    type="button"
                    data-testid="quiz-refresh-cycle-btn"
                    onClick={onNextCandidate}
                    className="font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    {copy.quizRefreshNextUnit} ({queueIndex + 1}/{queueTotal})
                  </button>
                </>
              )}
            </div>

            <h2 className="mt-1 font-serif text-base sm:text-lg font-semibold leading-snug text-[#111827]">
              {unit.title[uiLang]}
            </h2>
            <p className="mt-0.5 text-xs text-[#4B5563]">{copy.quizRefreshHeadline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            data-testid="start-quiz-refresh-btn"
            onClick={onStartRecap}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{copy.quizRefreshCta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="dismiss-quiz-refresh-btn"
            onClick={onDismiss}
            aria-label={copy.quizRefreshDismiss}
            title={copy.quizRefreshDismiss}
            className="rounded-lg p-2 text-[#4B5563] hover:bg-white hover:text-[#111827] transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
