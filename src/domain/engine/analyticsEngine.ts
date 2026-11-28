import type {
  DailyGoalMinutes,
  LangCode,
  QuizAttempt,
  SavedNote,
  StudyActivityEntry,
  UiLang,
} from '../types/language';
import { LANG_CODES, getLangDisplayName } from '../constants/language';

export interface MonthlyStudyPoint {
  dateKey: string;
  label: string;
  fullDate: string;
  studyMinutes: number;
  unitsCompletedToday: number;
  cumulativeUnits: number;
}

export interface MonthlyProgressSummary {
  totalMinutes: number;
  dailyAverageMinutes: number;
  activeDays: number;
  currentStreakDays: number;
  unitsGained: number;
  goalMetDays: number;
}

export interface NotebookMasteryStats {
  mastered: number;
  learning: number;
  due: number;
  total: number;
}

const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const DAILY_STUDY_GOAL_MINUTES: DailyGoalMinutes = 20;
export const DAILY_GOAL_OPTIONS: DailyGoalMinutes[] = [10, 20, 30];

export function normalizeDailyGoalMinutes(val: unknown): DailyGoalMinutes {
  if (val === 10 || val === 20 || val === 30) return val;
  return DAILY_STUDY_GOAL_MINUTES;
}

export function getEffectiveStudyLog(
  studyLog?: StudyActivityEntry[],
  anchorDate?: Date
): StudyActivityEntry[] {
  return studyLog && studyLog.length > 0 ? studyLog : createInitialStudyLog(anchorDate);
}

export interface DailyGoalProgress {
  minutesToday: number;
  targetMinutes: DailyGoalMinutes;
  remainingMinutes: number;
  percentage: number;
  goalReached: boolean;
}

export function calculateDailyGoalProgress(
  studyLog: StudyActivityEntry[],
  targetMinutes: DailyGoalMinutes = DAILY_STUDY_GOAL_MINUTES,
  anchorDate: Date = new Date()
): DailyGoalProgress {
  const safeTarget = normalizeDailyGoalMinutes(targetMinutes);
  const todayKey = toDateKey(anchorDate);
  let minutesToday = 0;

  for (const entry of studyLog) {
    if (entry.date === todayKey) {
      minutesToday += Math.max(0, Math.round(entry.minutes));
    }
  }

  const remainingMinutes = Math.max(0, safeTarget - minutesToday);
  const percentage = Math.min(100, Math.round((minutesToday / safeTarget) * 100));

  return {
    minutesToday,
    targetMinutes: safeTarget,
    remainingMinutes,
    percentage,
    goalReached: minutesToday >= safeTarget,
  };
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(date: Date, uiLang: UiLang): string {
  const day = date.getDate();
  const month = uiLang === 'tr' ? TR_MONTHS[date.getMonth()] : EN_MONTHS[date.getMonth()];
  return uiLang === 'tr' ? `${day} ${month}` : `${month} ${day}`;
}

function shiftDays(anchor: Date, offsetDays: number): Date {
  const d = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  d.setDate(d.getDate() + offsetDays);
  return d;
}

export function createInitialStudyLog(anchorDate: Date = new Date()): StudyActivityEntry[] {
  const minutesPattern = [
    12, 18, 0, 15, 22, 25, 14, 0, 19, 24,
    28, 16, 20, 0, 22, 26, 30, 18, 24, 15,
    0, 21, 27, 24, 32, 20, 25, 29, 26, 18,
  ];
  const entries: StudyActivityEntry[] = [];
  for (let i = 0; i < 30; i += 1) {
    const dayDate = shiftDays(anchorDate, -(29 - i));
    const unitsCompleted = i === 7 || i === 18 || i === 28 ? 1 : 0;
    entries.push({
      date: toDateKey(dayDate),
      minutes: minutesPattern[i] ?? 15,
      unitsCompleted,
    });
  }
  return entries;
}

export function recordStudySession(
  log: StudyActivityEntry[],
  minutesDelta: number,
  unitsDelta = 0,
  anchorDate: Date = new Date()
): StudyActivityEntry[] {
  const todayKey = toDateKey(anchorDate);
  const safeMinutes = Math.max(0, Math.round(minutesDelta));
  const safeUnits = Math.max(0, Math.round(unitsDelta));
  if (safeMinutes === 0 && safeUnits === 0) return log;

  let found = false;
  const next = log.map((entry) => {
    if (entry.date !== todayKey) return entry;
    found = true;
    return {
      ...entry,
      minutes: entry.minutes + safeMinutes,
      unitsCompleted: entry.unitsCompleted + safeUnits,
    };
  });

  if (!found) {
    next.push({
      date: todayKey,
      minutes: safeMinutes,
      unitsCompleted: safeUnits,
    });
  }

  return next.sort((a, b) => a.date.localeCompare(b.date)).slice(-60);
}

export function buildMonthlyStudySeries(params: {
  studyLog: StudyActivityEntry[];
  completedUnitsCount: number;
  quizHistory: QuizAttempt[];
  uiLang: UiLang;
  days?: number;
  anchorDate?: Date;
}): MonthlyStudyPoint[] {
  const {
    studyLog,
    completedUnitsCount,
    quizHistory,
    uiLang,
    days = 30,
    anchorDate = new Date(),
  } = params;

  const windowDays = Math.max(7, Math.min(30, days));
  const byDate = new Map<string, StudyActivityEntry>();
  for (const item of studyLog) {
    byDate.set(item.date, item);
  }

  const quizUnitsByDate = new Map<string, Set<string>>();
  for (const attempt of quizHistory) {
    const parsed = new Date(attempt.completedAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = toDateKey(parsed);
    const set = quizUnitsByDate.get(key) ?? new Set<string>();
    set.add(attempt.unitId);
    quizUnitsByDate.set(key, set);
  }

  const rawPoints: {
    dateKey: string;
    label: string;
    fullDate: string;
    studyMinutes: number;
    unitsCompletedToday: number;
  }[] = [];

  for (let i = 0; i < windowDays; i += 1) {
    const d = shiftDays(anchorDate, -(windowDays - 1 - i));
    const dateKey = toDateKey(d);
    const logged = byDate.get(dateKey);
    const quizUnits = quizUnitsByDate.get(dateKey)?.size ?? 0;
    const unitsToday = Math.max(logged?.unitsCompleted ?? 0, quizUnits);

    rawPoints.push({
      dateKey,
      label: formatShortDate(d, uiLang),
      fullDate: `${formatShortDate(d, uiLang)} ${d.getFullYear()}`,
      studyMinutes: logged?.minutes ?? 0,
      unitsCompletedToday: unitsToday,
    });
  }

  const totalWindowUnits = rawPoints.reduce((acc, p) => acc + p.unitsCompletedToday, 0);
  let running = Math.max(0, completedUnitsCount - totalWindowUnits);

  return rawPoints.map((p, idx) => {
    running = Math.min(completedUnitsCount, running + p.unitsCompletedToday);
    if (idx === rawPoints.length - 1) {
      running = completedUnitsCount;
    }
    return {
      ...p,
      cumulativeUnits: running,
    };
  });
}

export function summarizeMonthlyProgress(
  series: MonthlyStudyPoint[],
  dailyGoalMinutes: DailyGoalMinutes = DAILY_STUDY_GOAL_MINUTES
): MonthlyProgressSummary {
  if (series.length === 0) {
    return {
      totalMinutes: 0,
      dailyAverageMinutes: 0,
      activeDays: 0,
      currentStreakDays: 0,
      unitsGained: 0,
      goalMetDays: 0,
    };
  }

  const totalMinutes = series.reduce((acc, p) => acc + p.studyMinutes, 0);
  const activeDays = series.filter((p) => p.studyMinutes > 0).length;
  const goalMetDays = series.filter((p) => p.studyMinutes >= dailyGoalMinutes).length;
  const dailyAverageMinutes = Math.round(totalMinutes / series.length);

  let currentStreakDays = 0;
  for (let i = series.length - 1; i >= 0; i -= 1) {
    if (series[i].studyMinutes > 0) {
      currentStreakDays += 1;
    } else if (i === series.length - 1) {
      continue;
    } else {
      break;
    }
  }

  const firstCumulative = series[0].cumulativeUnits;
  const lastCumulative = series[series.length - 1].cumulativeUnits;
  const unitsGained = Math.max(
    lastCumulative - firstCumulative,
    series.reduce((acc, p) => acc + p.unitsCompletedToday, 0)
  );

  return {
    totalMinutes,
    dailyAverageMinutes,
    activeDays,
    currentStreakDays,
    unitsGained,
    goalMetDays,
  };
}

export interface StreakDayMarker {
  dateKey: string;
  label: string;
  active: boolean;
  minutes: number;
  isToday: boolean;
}

export interface StudyStreakStats {
  currentStreak: number;
  longestStreak: number;
  studiedToday: boolean;
  recentDays: StreakDayMarker[];
}

export function calculateStudyStreak(
  studyLog: StudyActivityEntry[],
  uiLang: UiLang = 'tr',
  anchorDate: Date = new Date()
): StudyStreakStats {
  const byDate = new Map<string, StudyActivityEntry>();
  for (const entry of studyLog) {
    const prev = byDate.get(entry.date);
    if (!prev) {
      byDate.set(entry.date, entry);
    } else {
      byDate.set(entry.date, {
        date: entry.date,
        minutes: prev.minutes + entry.minutes,
        unitsCompleted: prev.unitsCompleted + entry.unitsCompleted,
      });
    }
  }

  const isDateActive = (dateKey: string): boolean => {
    const entry = byDate.get(dateKey);
    return Boolean(entry && (entry.minutes > 0 || entry.unitsCompleted > 0));
  };

  const todayKey = toDateKey(anchorDate);
  const studiedToday = isDateActive(todayKey);

  let currentStreak = 0;
  let offset = studiedToday ? 0 : -1;
  while (offset > -3650) {
    const key = toDateKey(shiftDays(anchorDate, offset));
    if (isDateActive(key)) {
      currentStreak += 1;
      offset -= 1;
    } else {
      break;
    }
  }

  const activeDates = Array.from(byDate.keys())
    .filter((k) => isDateActive(k))
    .sort((a, b) => a.localeCompare(b));

  let longestStreak = 0;
  let run = 0;
  let prevDayUtcMs: number | null = null;

  for (const key of activeDates) {
    const parts = key.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) continue;
    const utcMs = Date.UTC(parts[0], parts[1] - 1, parts[2]);
    if (prevDayUtcMs !== null && utcMs - prevDayUtcMs === 86_400_000) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDayUtcMs = utcMs;
  }

  const recentDays: StreakDayMarker[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = shiftDays(anchorDate, -i);
    const key = toDateKey(d);
    const entry = byDate.get(key);
    recentDays.push({
      dateKey: key,
      label: formatShortDate(d, uiLang),
      active: isDateActive(key),
      minutes: entry?.minutes ?? 0,
      isToday: i === 0,
    });
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    studiedToday,
    recentDays,
  };
}

export interface LanguageBalancePoint {
  lang: LangCode;
  language: string;
  completed: number;
  total: number;
  percentage: number;
}

const RADAR_UNIT_IDS_BY_LANG: Record<LangCode, string[]> = {
  tr: ['tr-u1', 'tr-u2', 'tr-u3'],
  en: ['en-u1', 'en-u2', 'en-u3'],
  de: ['de-u1', 'de-u2', 'de-u3'],
  ru: ['ru-u1', 'ru-u2', 'ru-u3'],
};

export function buildLanguageBalanceRadarData(
  completedUnits: string[],
  uiLang: UiLang
): LanguageBalancePoint[] {
  const completedSet = new Set(completedUnits);

  return LANG_CODES.map((lang) => {
    const unitIds = RADAR_UNIT_IDS_BY_LANG[lang];
    const completed = unitIds.filter((id) => completedSet.has(id)).length;
    const total = unitIds.length;
    return {
      lang,
      language: getLangDisplayName(lang, uiLang),
      completed,
      total,
      percentage: Math.round((completed / total) * 100),
    };
  });
}

export interface LanguageTrendPoint {
  dateKey: string;
  label: string;
  progressPct: number;
}

export interface LanguageGrowthTrend {
  lang: LangCode;
  points: LanguageTrendPoint[];
  startPct: number;
  endPct: number;
  deltaPct: number;
}

const FALLBACK_MILESTONE_OFFSETS: Record<LangCode, number[]> = {
  tr: [22, 12, 3],
  en: [18, 9, 2],
  de: [11, 5, 1],
  ru: [15, 7, 1],
};

export function buildLanguageGrowthTrends(params: {
  completedUnits: string[];
  quizHistory: QuizAttempt[];
  savedNotes: SavedNote[];
  studyLog: StudyActivityEntry[];
  uiLang: UiLang;
  days?: number;
  anchorDate?: Date;
}): Record<LangCode, LanguageGrowthTrend> {
  const {
    completedUnits,
    quizHistory,
    savedNotes,
    studyLog,
    uiLang,
    days = 30,
    anchorDate = new Date(),
  } = params;

  const windowDays = Math.max(7, Math.min(30, days));
  const completedSet = new Set(completedUnits);

  const dayDates: Date[] = [];
  const dayKeys: string[] = [];
  const dayLabels: string[] = [];
  const keyToIndex = new Map<string, number>();

  for (let i = 0; i < windowDays; i += 1) {
    const d = shiftDays(anchorDate, -(windowDays - 1 - i));
    const key = toDateKey(d);
    dayDates.push(d);
    dayKeys.push(key);
    dayLabels.push(formatShortDate(d, uiLang));
    keyToIndex.set(key, i);
  }

  const minutesByIndex = new Array<number>(windowDays).fill(0);
  for (const entry of studyLog) {
    const idx = keyToIndex.get(entry.date);
    if (idx !== undefined) {
      minutesByIndex[idx] = entry.minutes;
    }
  }

  const result = {} as Record<LangCode, LanguageGrowthTrend>;

  for (const lang of LANG_CODES) {
    const unitIds = RADAR_UNIT_IDS_BY_LANG[lang];
    const totalUnits = unitIds.length;
    const completedLangUnits = unitIds.filter((id) => completedSet.has(id));

    const unitCompletionDayIndex = new Map<string, number>();
    for (const attempt of quizHistory) {
      if (!attempt.unitId.startsWith(`${lang}-`)) continue;
      if (!completedSet.has(attempt.unitId)) continue;
      const parsed = new Date(attempt.completedAt);
      if (Number.isNaN(parsed.getTime())) continue;
      const idx = keyToIndex.get(toDateKey(parsed));
      if (idx !== undefined) {
        const prev = unitCompletionDayIndex.get(attempt.unitId);
        if (prev === undefined || idx < prev) {
          unitCompletionDayIndex.set(attempt.unitId, idx);
        }
      }
    }

    const fallbackOffsets = FALLBACK_MILESTONE_OFFSETS[lang];
    const milestoneIndices: number[] = completedLangUnits.map((unitId, orderIdx) => {
      const explicit = unitCompletionDayIndex.get(unitId);
      if (explicit !== undefined) return explicit;
      const daysAgo = fallbackOffsets[orderIdx] ?? Math.max(1, 14 - orderIdx * 4);
      return Math.max(2, Math.min(windowDays - 1, windowDays - 1 - daysAgo));
    });
    milestoneIndices.sort((a, b) => a - b);

    const noteGainByDay = new Array<number>(windowDays).fill(0);
    let priorNotes = 0;
    for (const note of savedNotes) {
      if (note.lang !== lang) continue;
      const parsed = new Date(note.createdAt);
      if (Number.isNaN(parsed.getTime())) continue;
      const idx = keyToIndex.get(toDateKey(parsed));
      if (idx !== undefined) {
        noteGainByDay[idx] += 1;
      } else if (parsed.getTime() < dayDates[0].getTime()) {
        priorNotes += 1;
      }
    }

    const unitWeight = 100 / totalUnits;
    const points: LanguageTrendPoint[] = [];
    let cumulativeNotes = priorNotes;
    let runningPct = 0;

    for (let i = 0; i < windowDays; i += 1) {
      cumulativeNotes += noteGainByDay[i];

      let unitContribution = 0;
      for (const mIdx of milestoneIndices) {
        if (i >= mIdx) {
          unitContribution += unitWeight;
        } else {
          const rampWindow = 7;
          const rampStart = Math.max(0, mIdx - rampWindow);
          if (i > rampStart) {
            let activeWeight = 0;
            let totalWeight = 0;
            for (let j = rampStart + 1; j <= mIdx; j += 1) {
              const w = minutesByIndex[j] > 0 ? 1.4 : 0.6;
              totalWeight += w;
              if (j <= i) activeWeight += w;
            }
            const ratio = totalWeight > 0 ? activeWeight / totalWeight : 0;
            unitContribution += unitWeight * ratio * 0.72;
          }
        }
      }

      const noteBonus = Math.min(6, cumulativeNotes * 2);
      const rawPct =
        completedLangUnits.length === totalUnits && milestoneIndices.every((m) => i >= m)
          ? 100
          : Math.min(
              98,
              unitContribution + (completedLangUnits.length > 0 ? Math.min(3, noteBonus) : noteBonus)
            );

      runningPct = Math.max(runningPct, Math.round(rawPct));

      points.push({
        dateKey: dayKeys[i],
        label: dayLabels[i],
        progressPct: runningPct,
      });
    }

    const exactUnitPct = Math.round((completedLangUnits.length / totalUnits) * 100);
    if (points.length > 0 && completedLangUnits.length > 0) {
      points[points.length - 1] = {
        ...points[points.length - 1],
        progressPct: exactUnitPct,
      };
      for (let i = 0; i < points.length - 1; i += 1) {
        if (points[i].progressPct > exactUnitPct) {
          points[i] = { ...points[i], progressPct: exactUnitPct };
        }
      }
    }

    const startPct = points[0]?.progressPct ?? 0;
    const endPct = points[points.length - 1]?.progressPct ?? 0;

    result[lang] = {
      lang,
      points,
      startPct,
      endPct,
      deltaPct: Math.max(0, endPct - startPct),
    };
  }

  return result;
}

export function computeNotebookMastery(
  notes: SavedNote[],
  now: Date = new Date()
): NotebookMasteryStats {
  const nowMs = now.getTime();
  let mastered = 0;
  let learning = 0;
  let due = 0;

  for (const n of notes) {
    const isDue = new Date(n.nextReviewAt).getTime() <= nowMs;
    if (n.repetitions >= 3 || n.intervalDays >= 7) {
      mastered += 1;
    } else if (isDue || n.repetitions === 0) {
      due += 1;
    } else {
      learning += 1;
    }
  }

  return {
    mastered,
    learning,
    due,
    total: notes.length,
  };
}

export interface UnitTimelinePoint {
  dateKey: string;
  label: string;
  fullDate: string;
  tr: number;
  en: number;
  de: number;
  ru: number;
  total: number;
  completedOnDay: Array<{ lang: LangCode; unitId: string }>;
}

export interface UnitTimelineMilestone {
  unitId: string;
  lang: LangCode;
  unitOrder: number;
  dateKey: string;
  label: string;
  fullDate: string;
}

export interface UnitCompletionTimelineResult {
  points: UnitTimelinePoint[];
  milestones: UnitTimelineMilestone[];
}

export function buildUnitCompletionTimeline(params: {
  completedUnits: string[];
  quizHistory: QuizAttempt[];
  uiLang: UiLang;
  days?: number;
  anchorDate?: Date;
}): UnitCompletionTimelineResult {
  const {
    completedUnits,
    quizHistory,
    uiLang,
    days = 30,
    anchorDate = new Date(),
  } = params;

  const windowDays = Math.max(7, Math.min(30, days));
  const completedSet = new Set(completedUnits);

  const dayDates: Date[] = [];
  const dayKeys: string[] = [];
  const dayLabels: string[] = [];
  const dayFullDates: string[] = [];
  const keyToIndex = new Map<string, number>();

  for (let i = 0; i < windowDays; i += 1) {
    const d = shiftDays(anchorDate, -(windowDays - 1 - i));
    const key = toDateKey(d);
    const shortLabel = formatShortDate(d, uiLang);
    dayDates.push(d);
    dayKeys.push(key);
    dayLabels.push(shortLabel);
    dayFullDates.push(`${shortLabel} ${d.getFullYear()}`);
    keyToIndex.set(key, i);
  }

  const earliestQuizByUnit = new Map<string, Date>();
  for (const attempt of quizHistory) {
    if (!completedSet.has(attempt.unitId)) continue;
    const parsed = new Date(attempt.completedAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const prev = earliestQuizByUnit.get(attempt.unitId);
    if (!prev || parsed.getTime() < prev.getTime()) {
      earliestQuizByUnit.set(attempt.unitId, parsed);
    }
  }

  const eventsByDay: Array<Array<{ lang: LangCode; unitId: string }>> = Array.from(
    { length: windowDays },
    () => []
  );
  const priorCounts: Record<LangCode, number> = { tr: 0, en: 0, de: 0, ru: 0 };
  const milestones: UnitTimelineMilestone[] = [];
  const windowStartMs = dayDates[0].getTime();

  for (const lang of LANG_CODES) {
    const unitIds = RADAR_UNIT_IDS_BY_LANG[lang];
    const completedForLang = unitIds.filter((id) => completedSet.has(id));
    const fallbackOffsets = FALLBACK_MILESTONE_OFFSETS[lang];

    completedForLang.forEach((unitId, orderIdx) => {
      const unitOrder = Number(unitId.split('-u')[1]) || orderIdx + 1;
      const recordedDate = earliestQuizByUnit.get(unitId);

      if (recordedDate) {
        const key = toDateKey(recordedDate);
        const idx = keyToIndex.get(key);
        if (idx !== undefined) {
          eventsByDay[idx].push({ lang, unitId });
          milestones.push({
            unitId,
            lang,
            unitOrder,
            dateKey: dayKeys[idx],
            label: dayLabels[idx],
            fullDate: dayFullDates[idx],
          });
        } else if (recordedDate.getTime() < windowStartMs) {
          priorCounts[lang] += 1;
          const shortLbl = formatShortDate(recordedDate, uiLang);
          milestones.push({
            unitId,
            lang,
            unitOrder,
            dateKey: key,
            label: shortLbl,
            fullDate: `${shortLbl} ${recordedDate.getFullYear()}`,
          });
        } else {
          const lastIdx = windowDays - 1;
          eventsByDay[lastIdx].push({ lang, unitId });
          milestones.push({
            unitId,
            lang,
            unitOrder,
            dateKey: dayKeys[lastIdx],
            label: dayLabels[lastIdx],
            fullDate: dayFullDates[lastIdx],
          });
        }
      } else {
        const daysAgo = fallbackOffsets[orderIdx] ?? Math.max(1, 12 - orderIdx * 4);
        const idx = Math.max(1, Math.min(windowDays - 1, windowDays - 1 - daysAgo));
        eventsByDay[idx].push({ lang, unitId });
        milestones.push({
          unitId,
          lang,
          unitOrder,
          dateKey: dayKeys[idx],
          label: dayLabels[idx],
          fullDate: dayFullDates[idx],
        });
      }
    });
  }

  const running: Record<LangCode, number> = { ...priorCounts };
  const points: UnitTimelinePoint[] = [];

  for (let i = 0; i < windowDays; i += 1) {
    const dayEvents = eventsByDay[i];
    for (const ev of dayEvents) {
      running[ev.lang] += 1;
    }
    const total = running.tr + running.en + running.de + running.ru;
    points.push({
      dateKey: dayKeys[i],
      label: dayLabels[i],
      fullDate: dayFullDates[i],
      tr: running.tr,
      en: running.en,
      de: running.de,
      ru: running.ru,
      total,
      completedOnDay: dayEvents,
    });
  }

  milestones.sort((a, b) => a.dateKey.localeCompare(b.dateKey) || a.unitOrder - b.unitOrder);

  return { points, milestones };
}

export interface RetentionRatePoint {
  dateKey: string;
  label: string;
  fullDate: string;
  retentionRate: number;
  avgIntervalDays: number;
  reviewedCards: number;
}

export interface RetentionRateSummary {
  points: RetentionRatePoint[];
  currentRate: number;
  deltaPct: number;
  avgIntervalDays: number;
  reviewedCount: number;
  totalCount: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function computeIntervalRetentionScore(
  intervalDays: number,
  easeFactor: number = 2.5
): number {
  if (intervalDays <= 0) return 0;
  const base = 56 + 42 * (1 - Math.exp(-intervalDays / 5.5));
  const easeBonus = (easeFactor - 2.5) * 4;
  return Math.round(Math.min(99, Math.max(50, base + easeBonus)));
}

export function buildRetentionRateSeries(params: {
  notes: SavedNote[];
  uiLang: UiLang;
  anchorDate?: Date;
}): RetentionRateSummary {
  const { notes, uiLang, anchorDate = new Date() } = params;
  const anchorMs = anchorDate.getTime();
  const offsets = [-12, -10, -8, -6, -4, -2, 0];

  const checkpoints = offsets.map((offset) => {
    const d = shiftDays(anchorDate, offset);
    return {
      date: d,
      ms: d.getTime(),
      dateKey: toDateKey(d),
      label: formatShortDate(d, uiLang),
      fullDate: `${formatShortDate(d, uiLang)} ${d.getFullYear()}`,
    };
  });

  const reviewedNotes = notes.filter((n) => n.repetitions > 0 && n.intervalDays > 0);

  if (reviewedNotes.length === 0) {
    return {
      points: checkpoints.map((cp) => ({
        dateKey: cp.dateKey,
        label: cp.label,
        fullDate: cp.fullDate,
        retentionRate: 0,
        avgIntervalDays: 0,
        reviewedCards: 0,
      })),
      currentRate: 0,
      deltaPct: 0,
      avgIntervalDays: 0,
      reviewedCount: 0,
      totalCount: notes.length,
    };
  }

  const cardTrajectories = reviewedNotes.map((note) => {
    const nextMs = Date.parse(note.nextReviewAt);
    const createdMs = Date.parse(note.createdAt);
    const inferredLastReviewMs = !Number.isNaN(nextMs)
      ? Math.min(anchorMs, nextMs - note.intervalDays * DAY_MS)
      : anchorMs;
    const endMs = Math.max(
      anchorMs - 12 * DAY_MS,
      Math.min(anchorMs, inferredLastReviewMs)
    );
    const spanDays = Math.max(
      4,
      Math.min(12, Math.max(note.repetitions * 3, Math.round(note.intervalDays * 1.4)))
    );
    const fallbackStartMs = endMs - spanDays * DAY_MS;
    const startMs = !Number.isNaN(createdMs)
      ? Math.min(fallbackStartMs, Math.max(anchorMs - 12 * DAY_MS, createdMs))
      : fallbackStartMs;

    return {
      startMs,
      endMs,
      finalInterval: note.intervalDays,
      finalEase: note.easeFactor || 2.5,
      initialInterval: Math.min(1, note.intervalDays),
      initialEase: Math.max(2.3, (note.easeFactor || 2.5) - 0.15 * Math.min(3, note.repetitions)),
    };
  });

  const points: RetentionRatePoint[] = checkpoints.map((cp) => {
    let scoreSum = 0;
    let intervalSum = 0;

    for (const card of cardTrajectories) {
      const denom = Math.max(DAY_MS, card.endMs - card.startMs);
      const rawProgress = (cp.ms - card.startMs) / denom;
      const t = Math.max(0, Math.min(1, rawProgress));
      const eased = Math.pow(t, 0.85);
      const effectiveInterval =
        card.initialInterval + (card.finalInterval - card.initialInterval) * eased;
      const effectiveEase = card.initialEase + (card.finalEase - card.initialEase) * eased;

      scoreSum += computeIntervalRetentionScore(effectiveInterval, effectiveEase);
      intervalSum += effectiveInterval;
    }

    const count = cardTrajectories.length;
    return {
      dateKey: cp.dateKey,
      label: cp.label,
      fullDate: cp.fullDate,
      retentionRate: Math.round(scoreSum / count),
      avgIntervalDays: Number((intervalSum / count).toFixed(1)),
      reviewedCards: count,
    };
  });

  const firstRate = points[0]?.retentionRate ?? 0;
  const lastPoint = points[points.length - 1];
  const currentRate = lastPoint?.retentionRate ?? 0;
  const avgIntervalDays = Number(
    (
      reviewedNotes.reduce((acc, n) => acc + n.intervalDays, 0) / reviewedNotes.length
    ).toFixed(1)
  );

  return {
    points,
    currentRate,
    deltaPct: currentRate - firstRate,
    avgIntervalDays,
    reviewedCount: reviewedNotes.length,
    totalCount: notes.length,
  };
}
