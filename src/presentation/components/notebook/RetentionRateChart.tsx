import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SavedNote, UiLang } from '../../../domain/types/language';
import {
  buildRetentionRateSeries,
  type RetentionRatePoint,
} from '../../../domain/engine/analyticsEngine';

interface RetentionRateChartProps {
  notes: SavedNote[];
  uiLang: UiLang;
}

interface RetentionTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: RetentionRatePoint;
  }>;
  uiLang: UiLang;
}

function RetentionTooltip({ active, payload, uiLang }: RetentionTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl border border-[#E7E5E0] bg-white px-3 py-2 shadow-sm">
      <p className="text-[11px] font-medium text-[#4B5563]">{point.fullDate}</p>
      <p className="mt-1 font-sans text-sm font-bold text-[#0F766E] tabular-nums">
        {uiLang === 'tr' ? `%${point.retentionRate}` : `${point.retentionRate}%`}{' '}
        <span className="text-[11px] font-medium text-[#4B5563]">
          {uiLang === 'tr' ? 'hatırlama' : 'retention'}
        </span>
      </p>
      {point.reviewedCards > 0 && (
        <p className="mt-0.5 text-[11px] text-[#4B5563] tabular-nums">
          {uiLang === 'tr'
            ? `Ort. aralık: ${point.avgIntervalDays} gün`
            : `Avg interval: ${point.avgIntervalDays}d`}
        </p>
      )}
    </div>
  );
}

export function RetentionRateChart({ notes, uiLang }: RetentionRateChartProps) {
  const summary = useMemo(
    () => buildRetentionRateSeries({ notes, uiLang }),
    [notes, uiLang]
  );

  const hasReviews = summary.reviewedCount > 0;
  const rateFormatted =
    uiLang === 'tr' ? `%${summary.currentRate}` : `${summary.currentRate}%`;
  const deltaFormatted =
    summary.deltaPct > 0
      ? uiLang === 'tr'
        ? `+%${summary.deltaPct}`
        : `+${summary.deltaPct}%`
      : summary.deltaPct < 0
        ? uiLang === 'tr'
          ? `-%${Math.abs(summary.deltaPct)}`
          : `-${Math.abs(summary.deltaPct)}%`
        : uiLang === 'tr'
          ? '%0'
          : '0%';

  return (
    <div
      data-testid="notebook-retention-card"
      className="studio-card flex flex-col justify-between rounded-2xl border border-[#E7E5E0] bg-white p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#111827]">
            {uiLang === 'tr' ? 'Hatırlama Oranı' : 'Retention Rate'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#4B5563]">
            {uiLang === 'tr'
              ? 'Tekrar aralıklarının gelişimine göre (son 14 gün)'
              : 'Based on interval growth of reviewed cards (14d)'}
          </p>
        </div>

        <div className="text-right shrink-0 tabular-nums">
          <div className="flex items-baseline justify-end gap-1.5">
            <span
              data-testid="retention-rate-value"
              className={`font-sans text-xl font-bold tracking-tight ${
                hasReviews ? 'text-[#0F766E]' : 'text-[#9CA3AF]'
              }`}
            >
              {hasReviews ? rateFormatted : '—'}
            </span>
            {hasReviews && summary.deltaPct !== 0 && (
              <span
                className={`text-[11px] font-semibold ${
                  summary.deltaPct > 0 ? 'text-[#047857]' : 'text-[#D97706]'
                }`}
              >
                {deltaFormatted}
              </span>
            )}
          </div>
          {hasReviews && (
            <p className="text-[10px] text-[#6B7280]">
              {uiLang === 'tr'
                ? `Ort. ${summary.avgIntervalDays} gün · ${summary.reviewedCount} kart`
                : `Avg ${summary.avgIntervalDays}d · ${summary.reviewedCount} cards`}
            </p>
          )}
        </div>
      </div>

      {hasReviews ? (
        <div className="mt-3 h-[112px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={summary.points}
              margin={{ top: 8, right: 16, left: -4, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--chart-grid)"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: 'var(--chart-axis)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--chart-grid)' }}
                interval={2}
              />
              <YAxis
                domain={[40, 100]}
                ticks={[50, 75, 100]}
                tick={{ fontSize: 10, fill: 'var(--chart-axis)' }}
                tickFormatter={(val: number) =>
                  uiLang === 'tr' ? `%${val}` : `${val}%`
                }
                tickLine={false}
                axisLine={false}
                width={42}
              />
              <ReferenceLine
                y={80}
                stroke="#D97706"
                strokeDasharray="3 3"
                strokeWidth={1}
              />
              <Tooltip content={<RetentionTooltip uiLang={uiLang} />} />
              <Line
                type="monotone"
                dataKey="retentionRate"
                stroke="var(--accent-teal-text)"
                strokeWidth={2.25}
                isAnimationActive={false}
                dot={{
                  r: 3,
                  fill: 'var(--accent-teal-text)',
                  stroke: 'var(--surface-card)',
                  strokeWidth: 1.5,
                }}
                activeDot={{
                  r: 4.5,
                  fill: '#D97706',
                  stroke: 'var(--surface-card)',
                  strokeWidth: 1.75,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-3 flex h-[112px] items-center justify-center rounded-xl border border-dashed border-[#E7E5E0] bg-[#FAF9F6] px-4 text-center text-xs text-[#6B7280]">
          {uiLang === 'tr'
            ? 'İlk kartını başarıyla tekrar ettiğinde hatırlama eğrin burada oluşur.'
            : 'Successfully review a card to start plotting your retention curve.'}
        </div>
      )}
    </div>
  );
}
