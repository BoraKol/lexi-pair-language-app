import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2 } from 'lucide-react';
import { LANG_CODES } from '../../../domain/constants/language';
import {
  buildUnitCompletionTimeline,
  type UnitTimelinePoint,
} from '../../../domain/engine/analyticsEngine';
import type { LangCode, QuizAttempt, UiLang } from '../../../domain/types/language';
import { UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';

interface ProgressDashboardProps {
  uiLang: UiLang;
  completedUnits: string[];
  quizHistory: QuizAttempt[];
}

const LANG_SERIES_STYLE: Record<
  LangCode,
  { stroke: string; fill: string; gradientId: string }
> = {
  tr: { stroke: '#0F766E', fill: '#0F766E', gradientId: 'timelinePrimaryTeal' },
  en: { stroke: '#0D9488', fill: '#14B8A6', gradientId: 'timelineTealMid' },
  de: { stroke: '#115E59', fill: '#0F766E', gradientId: 'timelineTealDeep' },
  ru: { stroke: '#2DD4BF', fill: '#5EEAD4', gradientId: 'timelineTealSoft' },
};

interface TimelineTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: UnitTimelinePoint;
  }>;
  uiLang: UiLang;
  selectedLang: 'all' | LangCode;
}

function TimelineTooltip({ active, payload, uiLang, selectedLang }: TimelineTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const unitsWord = uiLang === 'tr' ? 'ünite' : 'units';
  const visibleLangs = selectedLang === 'all' ? LANG_CODES : [selectedLang];

  return (
    <div className="rounded-xl border border-[#E7E5E0] bg-white px-3.5 py-2.5 shadow-sm">
      <p className="text-[11px] font-medium text-[#4B5563]">{point.fullDate}</p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        {visibleLangs.map((lang) => (
          <div key={lang} className="flex items-center justify-between gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#4B5563]">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    selectedLang === 'all' ? LANG_SERIES_STYLE[lang].stroke : '#0F766E',
                }}
                aria-hidden="true"
              />
              <span>{getLangDisplayName(lang, uiLang)}</span>
            </span>
            <span className="font-semibold text-[#111827]">
              {point[lang]} / 3 {unitsWord}
            </span>
          </div>
        ))}
        {selectedLang === 'all' && (
          <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-[#E7E5E0] pt-1.5 text-xs">
            <span className="font-medium text-[#4B5563]">
              {uiLang === 'tr' ? 'Toplam' : 'Total'}
            </span>
            <span className="font-bold text-[#0F766E]">
              {point.total} {unitsWord}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProgressDashboard({
  uiLang,
  completedUnits,
  quizHistory,
}: ProgressDashboardProps) {
  const copy = UI_COPY[uiLang].profile;
  const [selectedLang, setSelectedLang] = useState<'all' | LangCode>('all');

  const { points, milestones } = useMemo(
    () =>
      buildUnitCompletionTimeline({
        completedUnits,
        quizHistory,
        uiLang,
        days: 30,
      }),
    [completedUnits, quizHistory, uiLang]
  );

  const visibleMilestones = useMemo(
    () =>
      selectedLang === 'all'
        ? milestones
        : milestones.filter((m) => m.lang === selectedLang),
    [milestones, selectedLang]
  );

  const latestPoint = points[points.length - 1];
  const activeStackedLangs = useMemo(() => {
    const nonZero = LANG_CODES.filter((l) => (latestPoint?.[l] ?? 0) > 0);
    return nonZero.length > 0 ? nonZero : (['tr'] as LangCode[]);
  }, [latestPoint]);

  const yMax =
    selectedLang === 'all'
      ? Math.max(4, Math.min(12, completedUnits.length + 1))
      : 3;

  const yTicks = useMemo(() => {
    const step = yMax > 6 ? 2 : 1;
    const arr: number[] = [];
    for (let v = 0; v <= yMax; v += step) arr.push(v);
    if (arr[arr.length - 1] !== yMax) arr.push(yMax);
    return arr;
  }, [yMax]);

  return (
    <div
      data-testid="progress-dashboard"
      className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#111827]">{copy.timelineTitle}</h2>
          <p className="mt-1 text-xs text-[#4B5563]">{copy.timelineSubtitle}</p>
        </div>

        <div
          role="group"
          aria-label={uiLang === 'tr' ? 'Dil filtresi' : 'Language filter'}
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] p-1 w-fit"
        >
          <button
            type="button"
            aria-pressed={selectedLang === 'all'}
            onClick={() => setSelectedLang('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedLang === 'all'
                ? 'bg-[#0F766E] text-white shadow-2xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {copy.timelineAllLanguages}
          </button>
          {LANG_CODES.map((lang) => (
            <button
              key={lang}
              type="button"
              aria-pressed={selectedLang === lang}
              onClick={() => setSelectedLang(lang)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedLang === lang
                  ? 'bg-[#0F766E] text-white shadow-2xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {getLangDisplayName(lang, uiLang)}
            </button>
          ))}
        </div>
      </div>

      {selectedLang === 'all' && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4B5563] tabular-nums">
          {LANG_CODES.map((lang) => {
            const count = latestPoint?.[lang] ?? 0;
            return (
              <span key={lang} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: LANG_SERIES_STYLE[lang].stroke }}
                  aria-hidden="true"
                />
                <span>{getLangDisplayName(lang, uiLang)}:</span>
                <strong className="font-semibold text-[#111827]">{count}/3</strong>
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-4 h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="timelinePrimaryTeal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0F766E" stopOpacity={0.34} />
                <stop offset="95%" stopColor="#0F766E" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="timelineTealMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="timelineTealDeep" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#115E59" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#115E59" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="timelineTealSoft" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.26} />
                <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0.04} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
              tickLine={false}
              axisLine={{ stroke: 'var(--chart-grid)' }}
              interval={4}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, yMax]}
              ticks={yTicks}
              tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip content={<TimelineTooltip uiLang={uiLang} selectedLang={selectedLang} />} />

            {selectedLang === 'all' ? (
              activeStackedLangs.map((lang) => (
                <Area
                  key={lang}
                  type="stepAfter"
                  dataKey={lang}
                  stackId="units"
                  name={getLangDisplayName(lang, uiLang)}
                  stroke={LANG_SERIES_STYLE[lang].stroke}
                  strokeWidth={2}
                  fill={`url(#${LANG_SERIES_STYLE[lang].gradientId})`}
                  isAnimationActive={false}
                />
              ))
            ) : (
              <Area
                type="stepAfter"
                dataKey={selectedLang}
                name={getLangDisplayName(selectedLang, uiLang)}
                stroke="#0F766E"
                strokeWidth={2.5}
                fill="url(#timelinePrimaryTeal)"
                isAnimationActive={false}
                dot={(props: {
                  cx?: number;
                  cy?: number;
                  index?: number;
                  payload?: UnitTimelinePoint;
                }) => {
                  const key = props.payload?.dateKey ?? String(props.index ?? 0);
                  const completedHere = props.payload?.completedOnDay.some(
                    (ev) => ev.lang === selectedLang
                  );
                  if (!completedHere || props.cx == null || props.cy == null) {
                    return <g key={`tl-empty-${key}`} />;
                  }
                  return (
                    <circle
                      key={`tl-dot-${key}`}
                      cx={props.cx}
                      cy={props.cy}
                      r={4.5}
                      fill="var(--accent-teal-text)"
                      stroke="var(--surface-card)"
                      strokeWidth={2}
                    />
                  );
                }}
                activeDot={{
                  r: 5.5,
                  fill: 'var(--accent-teal-text)',
                  stroke: 'var(--surface-card)',
                  strokeWidth: 2,
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 border-t border-[#E7E5E0] pt-4">
        <p className="text-xs font-semibold text-[#4B5563]">{copy.timelineMilestonesTitle}</p>

        {visibleMilestones.length === 0 ? (
          <p className="mt-2 text-xs text-[#6B7280]">{copy.timelineEmpty}</p>
        ) : (
          <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleMilestones.map((m) => (
              <li
                key={m.unitId}
                className="flex items-center gap-2.5 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-xs tabular-nums"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#111827]">
                    {getLangDisplayName(m.lang, uiLang)} · {copy.timelineUnitPrefix} {m.unitOrder}
                  </p>
                  <p className="text-[11px] text-[#4B5563]">{m.fullDate}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
