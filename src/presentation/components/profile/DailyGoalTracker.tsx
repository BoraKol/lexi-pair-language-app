import { motion, useReducedMotion } from 'motion/react';
import { Check, CheckCircle2 } from 'lucide-react';
import { EASE_OUT_EXPO } from '../../../domain/constants/language';
import type { DailyGoalMinutes, StudyActivityEntry, UiLang } from '../../../domain/types/language';
import {
  DAILY_GOAL_OPTIONS,
  calculateDailyGoalProgress,
} from '../../../domain/engine/analyticsEngine';
import { UI_COPY } from '../../i18n/uiCopy';

interface DailyGoalTrackerProps {
  uiLang: UiLang;
  dailyGoalMinutes: DailyGoalMinutes;
  studyLog: StudyActivityEntry[];
  onSelectGoal: (minutes: DailyGoalMinutes) => void;
}

export function DailyGoalTracker({
  uiLang,
  dailyGoalMinutes,
  studyLog,
  onSelectGoal,
}: DailyGoalTrackerProps) {
  const copy = UI_COPY[uiLang].profile;
  const reducedMotion = useReducedMotion();
  const progress = calculateDailyGoalProgress(studyLog, dailyGoalMinutes);

  const size = 112;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress.percentage / 100) * circumference;

  const pctLabel =
    uiLang === 'tr' ? `%${progress.percentage}` : `${progress.percentage}%`;
  const bonusMinutes = Math.max(0, progress.minutesToday - progress.targetMinutes);

  const paceLabels: Record<DailyGoalMinutes, string> = {
    10: copy.dailyGoalLightShort,
    20: copy.dailyGoalSteadyShort,
    30: copy.dailyGoalDeepShort,
  };

  return (
    <section
      data-testid="daily-goal-tracker"
      aria-labelledby="daily-goal-tracker-heading"
      className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left Zone: Circular Progress Indicator + Today's Progress Summary */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div
            role="progressbar"
            aria-label={`${copy.dailyGoalTrackerKicker}: ${progress.minutesToday} / ${progress.targetMinutes} ${copy.minutesShort} (${pctLabel})`}
            aria-valuenow={progress.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            data-testid="daily-goal-tracker-ring"
            className="relative inline-flex shrink-0 items-center justify-center self-start sm:self-center"
            style={{ width: size, height: size }}
          >
            <svg
              width={size}
              height={size}
              className="-rotate-90"
              aria-hidden="true"
            >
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
                stroke={
                  progress.goalReached
                    ? 'var(--tint-success-text)'
                    : 'var(--accent-teal-text)'
                }
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={
                  reducedMotion
                    ? { strokeDashoffset: dashOffset }
                    : { strokeDashoffset: circumference }
                }
                animate={{ strokeDashoffset: dashOffset }}
                transition={{
                  duration: reducedMotion ? 0.01 : 0.65,
                  ease: [...EASE_OUT_EXPO],
                }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center tabular-nums">
              <span
                data-testid="daily-goal-tracker-pct"
                className={`font-sans text-2xl font-bold tracking-tight leading-none ${
                  progress.goalReached ? 'text-[#047857]' : 'text-[#111827]'
                }`}
              >
                {pctLabel}
              </span>
              <span className="mt-1 text-[11px] font-medium text-[#4B5563] leading-none">
                {progress.minutesToday}/{progress.targetMinutes} {copy.minutesShort}
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0F766E]">
              {copy.dailyGoalTrackerKicker}
            </p>
            <h2
              id="daily-goal-tracker-heading"
              className="mt-1 font-serif text-xl font-semibold text-[#111827]"
            >
              {progress.goalReached
                ? copy.dailyGoalCompletedBadge
                : copy.dailyGoalTrackerHeading}
            </h2>

            <p className="mt-1.5 text-sm text-[#4B5563] tabular-nums">
              <strong className="font-semibold text-[#111827]">
                {progress.minutesToday} / {progress.targetMinutes} {copy.minutesShort}
              </strong>{' '}
              {copy.dailyGoalTrackerStudiedToday}
            </p>

            <p
              data-testid="daily-goal-tracker-status"
              className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums ${
                progress.goalReached ? 'text-[#047857]' : 'text-[#D97706]'
              }`}
            >
              {progress.goalReached ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {bonusMinutes > 0
                      ? `+${bonusMinutes} ${copy.minutesShort} ${copy.dailyGoalTrackerBonus}`
                      : copy.dailyGoalCompletedBadge}
                  </span>
                </>
              ) : (
                <span>
                  {progress.remainingMinutes} {copy.dailyGoalMinutesLeft}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Right Zone: 10 / 20 / 30 Minute Target Selector */}
        <div className="w-full lg:w-auto lg:min-w-[336px]">
          <p className="mb-2 text-xs font-medium text-[#4B5563]">
            {copy.dailyGoalTrackerSelectorLabel}
          </p>
          <div
            role="radiogroup"
            aria-label={copy.dailyGoalTrackerSelectorLabel}
            className="grid grid-cols-3 gap-2.5"
          >
            {DAILY_GOAL_OPTIONS.map((mins) => {
              const active = dailyGoalMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`daily-goal-tracker-option-${mins}`}
                  onClick={() => onSelectGoal(mins)}
                  className={`flex flex-col items-start justify-between rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0F766E] bg-[#ECFDF5] text-[#111827]'
                      : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#111827] hover:border-[#0F766E]/60'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={`font-sans text-base font-bold tracking-tight tabular-nums whitespace-nowrap ${
                        active ? 'text-[#0F766E]' : 'text-[#111827]'
                      }`}
                    >
                      {mins}{' '}
                      <span className="text-xs font-semibold">{copy.minutesShort}</span>
                    </span>
                    {active && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span className="mt-1 text-[11px] font-medium text-[#4B5563]">
                    {paceLabels[mins]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
