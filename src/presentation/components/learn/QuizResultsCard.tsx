import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Award, CheckCircle2, RotateCcw } from 'lucide-react';
import type { UiLang } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';

interface QuizResultsCardProps {
  uiLang: UiLang;
  score: number;
  total: number;
  missedCount: number;
  onRetry: () => void;
  onContinueToPractice: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function QuizResultsCard({
  uiLang,
  score,
  total,
  missedCount,
  onRetry,
  onContinueToPractice,
}: QuizResultsCardProps) {
  const copy = UI_COPY[uiLang].learn;
  const reducedMotion = useReducedMotion();

  const percentage = total > 0 ? Math.max(0, Math.min(100, Math.round((score / total) * 100))) : 0;
  const passed = percentage >= 70;
  const perfect = percentage === 100;

  const [displayPercentage, setDisplayPercentage] = useState(reducedMotion ? percentage : 0);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const controls = animate(0, percentage, {
      duration: 0.72,
      delay: 0.14,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => {
        setDisplayPercentage(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [percentage, reducedMotion]);

  const shownPercentage = reducedMotion ? percentage : displayPercentage;
  const size = 116;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  const ringColor = passed ? 'var(--tint-success-text)' : 'var(--accent-ochre)';
  const formattedPct = uiLang === 'tr' ? `%${shownPercentage}` : `${shownPercentage}%`;
  const finalAriaPct = uiLang === 'tr' ? `%${percentage}` : `${percentage}%`;

  const headline = perfect
    ? copy.quizPerfectTitle
    : passed
      ? copy.quizPassedTitle
      : copy.quizEncourageTitle;

  const subtitle = perfect
    ? copy.quizPerfectSubtitle
    : passed
      ? copy.quizPassedSubtitle
      : copy.quizEncourageSubtitle;

  return (
    <motion.section
      data-testid="quiz-results-card"
      aria-label={copy.quizScoreTitle}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.36, ease: EASE_OUT_EXPO }}
      className="relative overflow-hidden rounded-2xl border border-[#E7E5E0] bg-white p-7 sm:p-8 text-center"
    >
      {/* Subtle top hairline accent that scales across on completion */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
        className={`absolute inset-x-0 top-0 h-1 origin-left ${
          passed ? 'bg-[#0F766E]' : 'bg-[#D97706]'
        }`}
      />

      {/* Celebratory Emblem + Title */}
      <div className="flex flex-col items-center">
        <motion.div
          initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            reducedMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 320, damping: 22, delay: 0.06 }
          }
          className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
            passed
              ? 'border-[#047857]/20 bg-[#ECFDF5] text-[#047857]'
              : 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]'
          }`}
        >
          {passed ? (
            <Award className="h-5 w-5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          )}
        </motion.div>

        <motion.div
          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.32, delay: 0.1, ease: EASE_OUT_EXPO }}
          className="mt-3.5 max-w-md"
        >
          <p className="text-xs font-semibold text-[#0F766E]">{copy.quizScoreTitle}</p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
            {headline}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">{subtitle}</p>
        </motion.div>
      </div>

      {/* Animated Accuracy Ring & Highlighted Percentage Metric */}
      <motion.div
        data-testid="quiz-accuracy-highlight"
        initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.4, delay: 0.14, ease: EASE_OUT_EXPO }}
        className="mt-6 flex flex-col items-center"
      >
        <div
          className="relative inline-flex items-center justify-center"
          style={{ width: size, height: size }}
          role="img"
          aria-label={`${copy.accuracyLabel}: ${finalAriaPct}`}
        >
          {/* Single subtle celebratory expansion ring on passing completion */}
          {passed && !reducedMotion && (
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0.88, opacity: 0.45 }}
              animate={{ scale: 1.24, opacity: 0 }}
              transition={{ duration: 0.85, delay: 0.18, ease: EASE_OUT_EXPO }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#0F766E]"
            />
          )}

          <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--chart-track)"
              strokeWidth={strokeWidth}
            />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: reducedMotion ? dashOffset : circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.78,
                delay: 0.16,
                ease: EASE_OUT_EXPO,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              data-testid="quiz-accuracy-value"
              className={`font-sans text-2xl font-bold tracking-tight tabular-nums leading-none ${
                passed ? 'text-[#047857]' : 'text-[#D97706]'
              }`}
            >
              {formattedPct}
            </span>
            <span className="mt-1 text-[11px] font-medium text-[#4B5563] leading-none">
              {copy.accuracyLabel}
            </span>
          </div>
        </div>

        {/* Clean unboxed editorial summary line */}
        <motion.div
          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.3, delay: 0.22, ease: EASE_OUT_EXPO }}
          className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-sm text-[#4B5563] tabular-nums"
        >
          <span className="font-semibold text-[#111827]">
            {score} / {total} {copy.correctAnswersLabel}
          </span>
          <span aria-hidden="true" className="text-[#9CA3AF]">
            ·
          </span>
          <span className={`font-semibold ${passed ? 'text-[#047857]' : 'text-[#D97706]'}`}>
            {copy.accuracyLabel}: {formattedPct}
          </span>
        </motion.div>

        {missedCount > 0 && (
          <motion.p
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.28, delay: 0.26 }}
            className="mt-2.5 max-w-md text-xs text-[#D97706]"
          >
            {copy.missedSavedNote}
          </motion.p>
        )}
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.3, delay: 0.24, ease: EASE_OUT_EXPO }}
        className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t border-[#E7E5E0] pt-6"
      >
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#111827] hover:border-[#111827]/30 transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.retryQuiz}</span>
        </button>
        <button
          type="button"
          onClick={onContinueToPractice}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>{copy.stepPractice}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </motion.section>
  );
}
