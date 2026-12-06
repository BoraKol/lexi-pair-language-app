import { useMemo, useState } from 'react';
import { Check, Cloud, Flame, LogIn, LogOut, RotateCcw, Target } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CEFR_LEVELS, LANG_CODES, LEARNING_GOALS } from '../../../domain/constants/language';
import {
  buildLanguageBalanceRadarData,
  buildLanguageGrowthTrends,
  buildMonthlyStudySeries,
  calculateStudyStreak,
  getEffectiveStudyLog,
  normalizeDailyGoalMinutes,
  summarizeMonthlyProgress,
  type LanguageBalancePoint,
  type MonthlyStudyPoint,
} from '../../../domain/engine/analyticsEngine';
import type {
  CefrLevel,
  DailyGoalMinutes,
  GoalPatch,
  LangCode,
  LearningGoal,
  UiLang,
  UserState,
} from '../../../domain/types/language';
import { ALL_UNITS, getUnitsByLang } from '../../../infrastructure/data/curriculum';
import { GOAL_LABELS, LANGUAGE_META, LEVEL_LABELS, UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';
import { ProgressRing } from '../common/ProgressRing';
import { DailyGoalModal } from './DailyGoalModal';
import { DailyGoalTracker } from './DailyGoalTracker';
import { LanguageGrowthSparkline } from './LanguageGrowthSparkline';
import { ProgressDashboard } from './ProgressDashboard';

interface ProfileStatsProps {
  uiLang: UiLang;
  user: UserState;
  openDailyGoalTrigger?: number;
  onUpdateGoal: (patch: GoalPatch) => void;
  onUpdateDailyGoal: (minutes: DailyGoalMinutes) => void;
  onSelectLanguageCurriculum: (lang: LangCode) => void;
  onResetDemo: () => void;
  onExitDemo: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: MonthlyStudyPoint;
  }>;
  uiLang: UiLang;
  mode: 'minutes' | 'units';
}

function EditorialChartTooltip({ active, payload, uiLang, mode }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl border border-[#E7E5E0] bg-white px-3.5 py-2.5 shadow-sm">
      <p className="text-[11px] font-medium text-[#4B5563]">{point.fullDate}</p>
      {mode === 'minutes' ? (
        <p className="mt-1 font-sans text-sm font-bold text-[#0F766E] tabular-nums">
          {point.studyMinutes} {uiLang === 'tr' ? 'dk çalışma' : 'min studied'}
        </p>
      ) : (
        <div className="mt-1 space-y-0.5 tabular-nums">
          <p className="font-sans text-sm font-bold text-[#0F766E]">
            {point.cumulativeUnits} {uiLang === 'tr' ? 'toplam ünite' : 'total units'}
          </p>
          {point.unitsCompletedToday > 0 && (
            <p className="text-[11px] font-medium text-[#D97706]">
              +{point.unitsCompletedToday}{' '}
              {uiLang === 'tr' ? 'bu gün tamamlandı' : 'completed this day'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

interface RadarTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: LanguageBalancePoint;
  }>;
  uiLang: UiLang;
}

function LanguageBalanceTooltip({ active, payload, uiLang }: RadarTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl border border-[#E7E5E0] bg-white px-3.5 py-2.5 shadow-sm">
      <p className="text-xs font-semibold text-[#111827]">{point.language}</p>
      <p className="mt-1 font-sans text-sm font-bold text-[#0F766E] tabular-nums">
        {uiLang === 'tr' ? `%${point.percentage}` : `${point.percentage}%`}
        <span className="ml-1.5 text-xs font-medium text-[#4B5563]">
          ({point.completed}/{point.total} {uiLang === 'tr' ? 'ünite' : 'units'})
        </span>
      </p>
    </div>
  );
}

export function ProfileStats({
  uiLang,
  user,
  openDailyGoalTrigger = 0,
  onUpdateGoal,
  onUpdateDailyGoal,
  onSelectLanguageCurriculum,
  onResetDemo,
  onExitDemo,
  onOpenAuth,
  onSignOut,
}: ProfileStatsProps) {
  const copy = UI_COPY[uiLang].profile;
  const [confirmReset, setConfirmReset] = useState(false);
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(30);
  const [dailyGoalModalOpen, setDailyGoalModalOpen] = useState(openDailyGoalTrigger > 0);

  const dailyGoalMinutes = normalizeDailyGoalMinutes(user.dailyGoalMinutes);

  const avgAccuracy =
    user.quizHistory.length === 0
      ? 0
      : Math.round(
          user.quizHistory.reduce((acc, q) => acc + q.accuracy, 0) / user.quizHistory.length
        );

  const effectiveLog = useMemo(() => getEffectiveStudyLog(user.studyLog), [user.studyLog]);

  const chartSeries = useMemo(
    () =>
      buildMonthlyStudySeries({
        studyLog: effectiveLog,
        completedUnitsCount: user.completedUnits.length,
        quizHistory: user.quizHistory,
        uiLang,
        days: rangeDays,
      }),
    [effectiveLog, user.completedUnits.length, user.quizHistory, uiLang, rangeDays]
  );

  const monthlySummary = useMemo(
    () => summarizeMonthlyProgress(chartSeries, dailyGoalMinutes),
    [chartSeries, dailyGoalMinutes]
  );
  const streakStats = useMemo(
    () => calculateStudyStreak(effectiveLog, uiLang),
    [effectiveLog, uiLang]
  );
  const radarData = useMemo(
    () => buildLanguageBalanceRadarData(user.completedUnits, uiLang),
    [user.completedUnits, uiLang]
  );
  const languageTrends = useMemo(
    () =>
      buildLanguageGrowthTrends({
        completedUnits: user.completedUnits,
        quizHistory: user.quizHistory,
        savedNotes: user.savedNotes,
        studyLog: effectiveLog,
        uiLang,
        days: 30,
      }),
    [user.completedUnits, user.quizHistory, user.savedNotes, effectiveLog, uiLang]
  );

  const overallPct = Math.round((user.completedUnits.length / ALL_UNITS.length) * 100);
  const maxUnitTick = Math.max(4, Math.min(ALL_UNITS.length, user.completedUnits.length + 2));

  return (
    <section aria-labelledby="profile-heading" className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{user.isAuthenticated ? copy.accountStatusLive : copy.accountStatusDemo}</span>
          </p>
          <h1 id="profile-heading" className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
            {user.displayName}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            data-testid="open-daily-goal-modal"
            onClick={() => setDailyGoalModalOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors whitespace-nowrap cursor-pointer tabular-nums"
          >
            <Target className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>
              {copy.dailyGoalButton}: {dailyGoalMinutes} {copy.minutesShort}
            </span>
          </button>

          {user.isAuthenticated ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:border-[#B91C1C] hover:text-[#B91C1C] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{UI_COPY[uiLang].nav.signOut}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onExitDemo}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-white px-4 py-2 text-xs font-semibold text-[#4B5563] hover:border-[#0F766E] hover:text-[#111827] transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{UI_COPY[uiLang].nav.exitDemoFull}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.connectAccount}</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="studio-card flex flex-col gap-5 rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
              streakStats.currentStreak > 0
                ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]'
                : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#9CA3AF]'
            }`}
          >
            <Flame
              className={`h-6 w-6 ${streakStats.currentStreak > 0 ? 'fill-[#D97706]/20' : ''}`}
              aria-hidden="true"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#4B5563]">{copy.currentStreak}</p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-sans text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
                {streakStats.currentStreak}{' '}
                <span className="text-sm font-semibold text-[#D97706]">{copy.daysShort}</span>
              </p>
              <span className="text-xs text-[#4B5563] tabular-nums">
                {copy.longestStreak}:{' '}
                <strong className="font-semibold text-[#111827]">
                  {streakStats.longestStreak} {copy.daysShort}
                </strong>
                <span aria-hidden="true"> · </span>
                <span
                  className={
                    streakStats.studiedToday ? 'font-semibold text-[#047857]' : 'text-[#4B5563]'
                  }
                >
                  {streakStats.studiedToday ? copy.streakActiveToday : copy.streakPendingToday}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <span className="text-[11px] font-medium text-[#4B5563]">{copy.streakLast7Days}</span>
          <div className="flex items-center gap-2" role="list" aria-label={copy.streakLast7Days}>
            {streakStats.recentDays.map((day) => (
              <div
                key={day.dateKey}
                role="listitem"
                title={`${day.label}: ${day.minutes} ${copy.minutesShort}`}
                className="flex flex-col items-center gap-1"
              >
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                    day.active
                      ? 'border-[#D97706] bg-[#D97706] text-white'
                      : day.isToday
                        ? 'border-dashed border-[#D97706] bg-[#FFFBEB] text-[#D97706]'
                        : 'border-[#E7E5E0] bg-[#FAF9F6] text-transparent'
                  }`}
                >
                  {day.active && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
                </div>
                <span
                  className={`text-[10px] tabular-nums ${
                    day.isToday ? 'font-semibold text-[#111827]' : 'text-[#6B7280]'
                  }`}
                >
                  {day.dateKey.slice(8)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DailyGoalTracker
        uiLang={uiLang}
        dailyGoalMinutes={dailyGoalMinutes}
        studyLog={effectiveLog}
        onSelectGoal={onUpdateDailyGoal}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="studio-card flex items-center justify-between gap-3 rounded-2xl border border-[#E7E5E0] bg-white p-5">
          <div>
            <p className="text-xs font-medium text-[#4B5563]">{copy.completedUnits}</p>
            <p className="mt-2 font-sans text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
              {user.completedUnits.length}
              <span className="text-base font-medium text-[#9CA3AF]"> / {ALL_UNITS.length}</span>
            </p>
          </div>
          <ProgressRing
            percentage={overallPct}
            size={56}
            strokeWidth={5}
            label={uiLang === 'tr' ? `%${overallPct}` : `${overallPct}%`}
          />
        </div>

        <div className="studio-card flex items-center justify-between gap-3 rounded-2xl border border-[#E7E5E0] bg-white p-5">
          <div>
            <p className="text-xs font-medium text-[#4B5563]">{copy.quizAccuracy}</p>
            <p className="mt-2 font-sans text-3xl font-bold tracking-tight text-[#0F766E] tabular-nums">
              {user.quizHistory.length > 0
                ? uiLang === 'tr'
                  ? `%${avgAccuracy}`
                  : `${avgAccuracy}%`
                : '—'}
            </p>
          </div>
          {user.quizHistory.length > 0 && (
            <ProgressRing
              percentage={avgAccuracy}
              size={56}
              strokeWidth={5}
              label={uiLang === 'tr' ? `%${avgAccuracy}` : `${avgAccuracy}%`}
            />
          )}
        </div>

        <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">
            {copy.correctionsGiven} / {copy.correctionsReceived}
          </p>
          <p className="mt-2 font-sans text-3xl font-bold tracking-tight text-[#D97706] tabular-nums">
            {user.correctionsGiven}
            <span className="mx-1.5 text-lg font-medium text-[#9CA3AF]">/</span>
            {user.correctionsReceived}
          </p>
        </div>

        <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">{copy.savedNotes}</p>
          <p className="mt-2 font-sans text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
            {user.savedNotes.length}
          </p>
        </div>
      </div>

      <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#111827]">
              {copy.monthlyActivityTitle}
            </h2>
            <p className="mt-1 text-xs text-[#4B5563]">{copy.monthlyActivitySubtitle}</p>
          </div>

          <div
            role="group"
            aria-label={uiLang === 'tr' ? 'Zaman aralığı' : 'Time range'}
            className="flex items-center gap-1 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] p-1 w-fit"
          >
            {(
              [
                { days: 7 as const, label: copy.range7 },
                { days: 14 as const, label: copy.range14 },
                { days: 30 as const, label: copy.range30 },
              ]
            ).map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => setRangeDays(opt.days)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  rangeDays === opt.days
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-b border-[#E7E5E0] pb-5 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#4B5563]">{copy.totalStudyTime}</p>
            <p className="mt-1 font-sans text-xl font-bold tracking-tight text-[#111827] tabular-nums">
              {monthlySummary.totalMinutes}{' '}
              <span className="text-xs font-medium text-[#4B5563]">{copy.minutesShort}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4B5563]">{copy.dailyAverage}</p>
            <p className="mt-1 font-sans text-xl font-bold tracking-tight text-[#0F766E] tabular-nums">
              {monthlySummary.dailyAverageMinutes}{' '}
              <span className="text-xs font-medium text-[#4B5563]">{copy.minutesShort}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4B5563]">{copy.activeDays}</p>
            <p className="mt-1 font-sans text-xl font-bold tracking-tight text-[#111827] tabular-nums">
              {monthlySummary.activeDays}
              <span className="text-xs font-medium text-[#9CA3AF]"> / {rangeDays}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4B5563]">{copy.currentStreak}</p>
            <p className="mt-1 font-sans text-xl font-bold tracking-tight text-[#D97706] tabular-nums">
              {streakStats.currentStreak}{' '}
              <span className="text-xs font-medium text-[#4B5563]">{copy.daysShort}</span>
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#111827]">{copy.dailyStudyTitle}</h3>
              <button
                type="button"
                onClick={() => setDailyGoalModalOpen(true)}
                className="text-xs font-medium text-[#D97706] hover:underline underline-offset-4 tabular-nums cursor-pointer"
              >
                {copy.dailyGoalButton} ({dailyGoalMinutes} {copy.minutesShort})
              </button>
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--chart-grid)' }}
                    interval={rangeDays === 30 ? 4 : rangeDays === 14 ? 2 : 0}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                    tickLine={false}
                    axisLine={false}
                    unit={` ${copy.minutesShort}`}
                    width={54}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--chart-cursor)' }}
                    content={<EditorialChartTooltip uiLang={uiLang} mode="minutes" />}
                  />
                  <ReferenceLine
                    y={dailyGoalMinutes}
                    stroke="#D97706"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                  <Bar
                    dataKey="studyMinutes"
                    fill="#0F766E"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={rangeDays === 7 ? 36 : 16}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[#E7E5E0] lg:pl-6">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#111827]">{copy.unitGrowthTitle}</h3>
              <span className="text-xs font-medium text-[#0F766E] tabular-nums">
                {user.completedUnits.length} / {ALL_UNITS.length} {copy.unitsLabel}
              </span>
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSeries} margin={{ top: 10, right: 12, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="unitGrowthFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F766E" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#0F766E" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--chart-grid)' }}
                    interval={rangeDays === 30 ? 5 : rangeDays === 14 ? 2 : 0}
                  />
                  <YAxis
                    allowDecimals={false}
                    domain={[0, maxUnitTick]}
                    tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  <Tooltip content={<EditorialChartTooltip uiLang={uiLang} mode="units" />} />
                  <Area
                    type="stepAfter"
                    dataKey="cumulativeUnits"
                    stroke="#0F766E"
                    strokeWidth={2.5}
                    fill="url(#unitGrowthFill)"
                    isAnimationActive={false}
                    dot={(props: {
                      cx?: number;
                      cy?: number;
                      index?: number;
                      payload?: MonthlyStudyPoint;
                    }) => {
                      const key = props.payload?.dateKey ?? String(props.index ?? 0);
                      if (
                        !props.payload ||
                        props.payload.unitsCompletedToday <= 0 ||
                        props.cx == null ||
                        props.cy == null
                      ) {
                        return <g key={`empty-${key}`} />;
                      }
                      return (
                        <circle
                          key={`milestone-${key}`}
                          cx={props.cx}
                          cy={props.cy}
                          r={4.5}
                          fill="#D97706"
                          stroke="var(--surface-card)"
                          strokeWidth={2}
                        />
                      );
                    }}
                    activeDot={{
                      r: 5.5,
                      fill: '#D97706',
                      stroke: 'var(--surface-card)',
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#111827]">
              {copy.languageBreakdown}
            </h2>
            <span className="text-xs font-medium text-[#4B5563]">
              {copy.growthTrendWindow} · {copy.growthTrendLabel}
            </span>
          </div>

          <div className="mt-5 space-y-5">
            {LANG_CODES.map((lang) => {
              const langUnits = getUnitsByLang(lang);
              const done = langUnits.filter((u) => user.completedUnits.includes(u.id)).length;
              const pct = Math.round((done / langUnits.length) * 100);
              const langNotes = user.savedNotes.filter((n) => n.lang === lang).length;

              return (
                <div
                  key={lang}
                  className="flex flex-col gap-3.5 border-t border-[#E7E5E0] pt-4 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <ProgressRing
                      percentage={pct}
                      size={52}
                      strokeWidth={4.5}
                      label={uiLang === 'tr' ? `%${pct}` : `${pct}%`}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <button
                          type="button"
                          onClick={() => onSelectLanguageCurriculum(lang)}
                          className="font-semibold text-[#111827] hover:text-[#0F766E] transition-colors cursor-pointer"
                        >
                          {LANGUAGE_META[lang].nativeName}{' '}
                          <span className="font-normal text-xs text-[#4B5563]">
                            ({getLangDisplayName(lang, uiLang)})
                          </span>
                        </button>
                        <span className="text-xs text-[#4B5563] tabular-nums">
                          {done}/{langUnits.length} {copy.unitsLabel} · {langNotes}{' '}
                          {uiLang === 'tr' ? 'not' : 'notes'}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-2">
                        {langUnits.map((unit) => {
                          const unitDone = user.completedUnits.includes(unit.id);
                          return (
                            <div
                              key={unit.id}
                              className="flex flex-1 items-center gap-1.5"
                              title={`${uiLang === 'tr' ? `Ünite ${unit.order}` : `Unit ${unit.order}`}: ${unit.title[uiLang]}`}
                            >
                              <div
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                  unitDone ? 'bg-[#0F766E]' : 'bg-[#E7E5E0]'
                                }`}
                              />
                              {unitDone && (
                                <Check
                                  className="h-3 w-3 shrink-0 text-[#047857]"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <LanguageGrowthSparkline
                    trend={languageTrends[lang]}
                    uiLang={uiLang}
                    label={copy.growthTrendLabel}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6 lg:col-span-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#111827]">
              {copy.languageBalanceTitle}
            </h2>
            <p className="mt-1 text-xs text-[#4B5563]">{copy.languageBalanceSubtitle}</p>
          </div>

          <div className="mt-3 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="70%"
                margin={{ top: 12, right: 20, bottom: 12, left: 20 }}
                data={radarData}
              >
                <PolarGrid stroke="var(--chart-grid)" />
                <PolarAngleAxis
                  dataKey="language"
                  tick={{ fontSize: 12, fill: 'var(--chart-label)', fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  angle={45}
                  domain={[0, 100]}
                  ticks={[33, 67, 100]}
                  tick={{ fontSize: 10, fill: 'var(--chart-axis)' }}
                  tickFormatter={(val: number) => (uiLang === 'tr' ? `%${val}` : `${val}%`)}
                  axisLine={false}
                />
                <Tooltip content={<LanguageBalanceTooltip uiLang={uiLang} />} />
                <Radar
                  name={copy.radarSeriesLabel}
                  dataKey="percentage"
                  stroke="#0F766E"
                  strokeWidth={2}
                  fill="#0F766E"
                  fillOpacity={0.28}
                  isAnimationActive={false}
                  dot={{
                    r: 3.5,
                    fill: 'var(--accent-teal-text)',
                    stroke: 'var(--surface-card)',
                    strokeWidth: 1.5,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E5E0] pt-3 text-xs text-[#4B5563] tabular-nums">
            {radarData.map((pt) => (
              <span key={pt.lang}>
                {pt.language}:{' '}
                <strong className="font-semibold text-[#0F766E]">
                  {uiLang === 'tr' ? `%${pt.percentage}` : `${pt.percentage}%`}
                </strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      <ProgressDashboard
        uiLang={uiLang}
        completedUnits={user.completedUnits}
        quizHistory={user.quizHistory}
      />

      <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-semibold text-[#111827]">{copy.goalSettings}</h2>

          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#B91C1C] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.resetDemo}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-[#B91C1C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
                >
                  {copy.resetConfirm}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-[#E7E5E0] px-3 py-1.5 text-xs font-semibold text-[#4B5563] cursor-pointer"
                >
                  {UI_COPY[uiLang].practice.cancel}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#4B5563]">
              {UI_COPY[uiLang].landing.nativeLabel}
            </span>
            <select
              value={user.nativeLang}
              onChange={(e) => onUpdateGoal({ nativeLang: e.target.value as LangCode })}
              className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
            >
              {LANG_CODES.map((c) => (
                <option key={c} value={c}>
                  {LANGUAGE_META[c].nativeName}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#4B5563]">
              {UI_COPY[uiLang].landing.targetLabel}
            </span>
            <select
              value={user.targetLang}
              onChange={(e) => onUpdateGoal({ targetLang: e.target.value as LangCode })}
              className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
            >
              {LANG_CODES.map((c) => (
                <option key={c} value={c}>
                  {LANGUAGE_META[c].nativeName}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#4B5563]">
              {UI_COPY[uiLang].landing.levelLabel}
            </span>
            <select
              value={user.level}
              onChange={(e) => onUpdateGoal({ level: e.target.value as CefrLevel })}
              className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
            >
              {CEFR_LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {LEVEL_LABELS[lv][uiLang]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#4B5563]">
              {UI_COPY[uiLang].landing.goalLabel}
            </span>
            <select
              value={user.goal}
              onChange={(e) => onUpdateGoal({ goal: e.target.value as LearningGoal })}
              className="mt-1 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111827]"
            >
              {LEARNING_GOALS.map((g) => (
                <option key={g} value={g}>
                  {GOAL_LABELS[g][uiLang]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <DailyGoalModal
        isOpen={dailyGoalModalOpen}
        uiLang={uiLang}
        currentGoalMinutes={dailyGoalMinutes}
        studyLog={effectiveLog}
        onClose={() => setDailyGoalModalOpen(false)}
        onSave={onUpdateDailyGoal}
      />
    </section>
  );
}
