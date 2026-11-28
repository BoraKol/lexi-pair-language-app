import { memo } from 'react';
import { Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import type { LanguageGrowthTrend, LanguageTrendPoint } from '../../../domain/engine/analyticsEngine';
import type { UiLang } from '../../../domain/types/language';

interface LanguageGrowthSparklineProps {
  trend: LanguageGrowthTrend;
  uiLang: UiLang;
  label: string;
}

interface SparklineTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: LanguageTrendPoint;
  }>;
  uiLang: UiLang;
}

function SparklineTooltip({ active, payload, uiLang }: SparklineTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-lg border border-[#E7E5E0] bg-white px-2.5 py-1.5 shadow-sm">
      <p className="text-[10px] font-medium text-[#4B5563] whitespace-nowrap">{point.label}</p>
      <p className="mt-0.5 font-sans text-xs font-bold text-[#0F766E] tabular-nums whitespace-nowrap">
        {uiLang === 'tr' ? `%${point.progressPct}` : `${point.progressPct}%`}
      </p>
    </div>
  );
}

export const LanguageGrowthSparkline = memo(function LanguageGrowthSparkline({
  trend,
  uiLang,
  label,
}: LanguageGrowthSparklineProps) {
  const hasGrowth = trend.deltaPct > 0;
  const strokeColor = hasGrowth ? 'var(--accent-teal-text)' : 'var(--ink-faint)';
  const lastIndex = trend.points.length - 1;
  const yMax = Math.max(40, Math.min(100, trend.endPct + 12));
  const deltaFormatted =
    trend.deltaPct > 0
      ? uiLang === 'tr'
        ? `+%${trend.deltaPct}`
        : `+${trend.deltaPct}%`
      : uiLang === 'tr'
        ? '%0'
        : '0%';

  return (
    <div
      className="flex w-full flex-col justify-center sm:w-[144px] sm:shrink-0 sm:border-l sm:border-[#E7E5E0] sm:pl-4"
      aria-label={`${label}: ${deltaFormatted}`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-medium tracking-wide text-[#6B7280] whitespace-nowrap">
          {label}
        </span>
        <span
          className={`text-[11px] font-semibold tabular-nums whitespace-nowrap ${
            hasGrowth ? 'text-[#0F766E]' : 'text-[#9CA3AF]'
          }`}
        >
          {deltaFormatted}
        </span>
      </div>

      <div className="mt-1 h-[36px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend.points} margin={{ top: 5, right: 5, bottom: 4, left: 2 }}>
            <YAxis domain={[0, yMax]} hide />
            <ReferenceLine y={0} stroke="var(--chart-grid)" strokeWidth={1} />
            <Tooltip
              cursor={{
                stroke: 'var(--surface-border-strong)',
                strokeWidth: 1,
                strokeDasharray: '2 2',
              }}
              content={<SparklineTooltip uiLang={uiLang} />}
            />
            <Line
              type="monotone"
              dataKey="progressPct"
              stroke={strokeColor}
              strokeWidth={2}
              isAnimationActive={false}
              dot={(props: { cx?: number; cy?: number; index?: number }) => {
                if (props.index !== lastIndex || props.cx == null || props.cy == null) {
                  return <g key={`spark-dot-empty-${props.index ?? 0}`} />;
                }
                return (
                  <circle
                    key={`spark-dot-end-${trend.lang}`}
                    cx={props.cx}
                    cy={props.cy}
                    r={2.75}
                    fill={strokeColor}
                    stroke="var(--surface-card)"
                    strokeWidth={1.25}
                  />
                );
              }}
              activeDot={{
                r: 3.5,
                fill: 'var(--accent-teal-text)',
                stroke: 'var(--surface-card)',
                strokeWidth: 1.5,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});
