import { Check } from 'lucide-react';
import type { UiLang } from '../../../domain/types/language';
import type { DailyGoalProgress } from '../../../domain/engine/analyticsEngine';
import { UI_COPY } from '../../i18n/uiCopy';

interface HeaderDailyGoalRingProps {
  uiLang: UiLang;
  progress: DailyGoalProgress;
  onClick: () => void;
}

export function HeaderDailyGoalRing({
  uiLang,
  progress,
  onClick,
}: HeaderDailyGoalRingProps) {
  const navCopy = UI_COPY[uiLang].nav;
  const minUnit = UI_COPY[uiLang].profile.minutesShort;

  const size = 20;
  const strokeWidth = 2.6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress.percentage / 100) * circumference;

  const strokeColor = progress.goalReached
    ? 'var(--tint-success-text)'
    : 'var(--accent-teal-text)';

  const tooltip = progress.goalReached
    ? `${navCopy.dailyGoalRingTitle}: ${progress.minutesToday}/${progress.targetMinutes} ${minUnit} · ${navCopy.dailyGoalReached}`
    : `${navCopy.dailyGoalRingTitle}: ${progress.minutesToday}/${progress.targetMinutes} ${minUnit} (${uiLang === 'tr' ? `%${progress.percentage}` : `${progress.percentage}%`})`;

  return (
    <button
      type="button"
      data-testid="header-daily-goal-ring"
      onClick={onClick}
      title={tooltip}
      aria-label={tooltip}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 sm:px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
        progress.goalReached
          ? 'border-[#047857]/30 bg-[#ECFDF5] text-[#047857] hover:border-[#047857]'
          : 'border-[#E7E5E0] bg-white text-[#111827] hover:border-[#0F766E]'
      }`}
    >
      <span
        className="relative inline-flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--chart-track)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>
        {progress.goalReached && (
          <Check
            className="absolute h-2.5 w-2.5 text-[#047857] stroke-[3]"
            aria-hidden="true"
          />
        )}
      </span>

      <span className="hidden xl:inline font-bold">
        {progress.minutesToday}/{progress.targetMinutes}
        <span className="ml-0.5 font-medium text-[#4B5563]">{minUnit}</span>
      </span>
    </button>
  );
}
