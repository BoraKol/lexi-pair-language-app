import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLanguageBalanceRadarData,
  buildMonthlyStudySeries,
  computeNotebookMastery,
  createInitialStudyLog,
  recordStudySession,
  summarizeMonthlyProgress,
} from './analyticsEngine';
import type { SavedNote } from '../types/language';

test('createInitialStudyLog produces 30 ordered daily entries ending on anchor date', () => {
  const anchor = new Date(2026, 10, 28); // 2026-11-28
  const log = createInitialStudyLog(anchor);
  assert.equal(log.length, 30);
  assert.equal(log[29].date, '2026-11-28');
  assert.equal(log[0].date, '2026-10-30');
});

test('recordStudySession increments today minutes and completed units immutably', () => {
  const anchor = new Date(2026, 10, 28);
  const base = createInitialStudyLog(anchor);
  const beforeMinutes = base[29].minutes;
  const beforeUnits = base[29].unitsCompleted;
  const updated = recordStudySession(base, 14, 1, anchor);

  assert.equal(base[29].minutes, beforeMinutes);
  assert.equal(updated[updated.length - 1].date, '2026-11-28');
  assert.equal(updated[updated.length - 1].minutes, beforeMinutes + 14);
  assert.equal(updated[updated.length - 1].unitsCompleted, beforeUnits + 1);
});

test('buildMonthlyStudySeries produces monotonic cumulative unit growth ending at completedUnitsCount', () => {
  const anchor = new Date(2026, 10, 28);
  const base = recordStudySession(createInitialStudyLog(anchor), 12, 1, anchor);
  const series = buildMonthlyStudySeries({
    studyLog: base,
    completedUnitsCount: 3,
    quizHistory: [],
    uiLang: 'tr',
    days: 30,
    anchorDate: anchor,
  });

  assert.equal(series.length, 30);
  assert.equal(series[series.length - 1].cumulativeUnits, 3);
  for (let i = 1; i < series.length; i += 1) {
    assert.ok(
      series[i].cumulativeUnits >= series[i - 1].cumulativeUnits,
      'cumulativeUnits must never decrease'
    );
  }
});

test('summarizeMonthlyProgress calculates totals, active days, and streak accurately', () => {
  const anchor = new Date(2026, 10, 28);
  const series = buildMonthlyStudySeries({
    studyLog: [
      { date: '2026-11-26', minutes: 25, unitsCompleted: 1 },
      { date: '2026-11-27', minutes: 20, unitsCompleted: 0 },
      { date: '2026-11-28', minutes: 15, unitsCompleted: 1 },
    ],
    completedUnitsCount: 2,
    quizHistory: [],
    uiLang: 'en',
    days: 7,
    anchorDate: anchor,
  });

  const summary = summarizeMonthlyProgress(series);
  assert.equal(summary.totalMinutes, 60);
  assert.equal(summary.activeDays, 3);
  assert.equal(summary.currentStreakDays, 3);
  assert.equal(summary.goalMetDays, 2);
  assert.equal(summary.unitsGained, 2);
});

test('computeNotebookMastery separates mastered, learning, and due notes', () => {
  const now = new Date('2026-11-28T12:00:00.000Z');
  const notes: SavedNote[] = [
    {
      id: '1',
      lang: 'de',
      source: 'lesson',
      front: 'A',
      back: 'A',
      intervalDays: 10,
      easeFactor: 2.5,
      repetitions: 3,
      nextReviewAt: '2026-12-08T12:00:00.000Z',
      createdAt: '2026-11-01T12:00:00.000Z',
    },
    {
      id: '2',
      lang: 'de',
      source: 'lesson',
      front: 'B',
      back: 'B',
      intervalDays: 3,
      easeFactor: 2.5,
      repetitions: 1,
      nextReviewAt: '2026-12-01T12:00:00.000Z',
      createdAt: '2026-11-20T12:00:00.000Z',
    },
    {
      id: '3',
      lang: 'ru',
      source: 'chat',
      front: 'C',
      back: 'C',
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: '2026-11-27T12:00:00.000Z',
      createdAt: '2026-11-26T12:00:00.000Z',
    },
  ];

  const stats = computeNotebookMastery(notes, now);
  assert.deepEqual(stats, { mastered: 1, learning: 1, due: 1, total: 3 });
});

test('buildLanguageBalanceRadarData computes percentages and localizes language labels in TR and EN', () => {
  const completed = ['de-u1', 'de-u2', 'tr-u1', 'en-u1'];
  const trData = buildLanguageBalanceRadarData(completed, 'tr');
  const enData = buildLanguageBalanceRadarData(completed, 'en');

  assert.deepEqual(
    trData.map((d) => d.language),
    ['Türkçe', 'İngilizce', 'Almanca', 'Rusça']
  );
  assert.deepEqual(
    enData.map((d) => d.language),
    ['Turkish', 'English', 'German', 'Russian']
  );

  const dePoint = trData.find((d) => d.lang === 'de');
  const ruPoint = enData.find((d) => d.lang === 'ru');
  assert.equal(dePoint?.completed, 2);
  assert.equal(dePoint?.percentage, 67);
  assert.equal(ruPoint?.completed, 0);
  assert.equal(ruPoint?.percentage, 0);
});

test('buildLanguageGrowthTrends produces 30-day monotonic sparkline trends per language', async () => {
  const { buildLanguageGrowthTrends } = await import('./analyticsEngine');
  const anchor = new Date(2026, 10, 28);
  const log = createInitialStudyLog(anchor);
  const trends = buildLanguageGrowthTrends({
    completedUnits: ['de-u1', 'de-u2', 'tr-u1'],
    quizHistory: [
      {
        unitId: 'de-u1',
        lang: 'de',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-10T10:00:00.000Z',
      },
      {
        unitId: 'de-u2',
        lang: 'de',
        score: 5,
        total: 5,
        accuracy: 100,
        completedAt: '2026-11-25T10:00:00.000Z',
      },
    ],
    savedNotes: [
      {
        id: 'n-ru',
        lang: 'ru',
        source: 'lesson',
        front: 'Привет',
        back: 'Merhaba',
        intervalDays: 1,
        easeFactor: 2.5,
        repetitions: 1,
        nextReviewAt: '2026-11-29T10:00:00.000Z',
        createdAt: '2026-11-24T10:00:00.000Z',
      },
    ],
    studyLog: log,
    uiLang: 'en',
    days: 30,
    anchorDate: anchor,
  });

  assert.equal(trends.de.points.length, 30);
  assert.equal(trends.de.endPct, 67);
  assert.ok(trends.de.deltaPct > 0);
  assert.equal(trends.tr.endPct, 33);
  assert.equal(trends.en.endPct, 0);
  assert.equal(trends.en.deltaPct, 0);
  assert.ok(trends.ru.endPct > 0);

  for (const lang of ['tr', 'en', 'de', 'ru'] as const) {
    const pts = trends[lang].points;
    for (let i = 1; i < pts.length; i += 1) {
      assert.ok(
        pts[i].progressPct >= pts[i - 1].progressPct,
        `${lang} growth trend must be monotonic`
      );
    }
  }
});

test('calculateStudyStreak computes consecutive active days, yesterday grace window, and longest streak', async () => {
  const { calculateStudyStreak } = await import('./analyticsEngine');
  const anchor = new Date(2026, 10, 28); // 2026-11-28

  // Baseline seeded log has 9 consecutive active days ending on anchor date
  const seeded = calculateStudyStreak(createInitialStudyLog(anchor), 'tr', anchor);
  assert.equal(seeded.currentStreak, 9);
  assert.equal(seeded.studiedToday, true);
  assert.equal(seeded.recentDays.length, 7);
  assert.equal(seeded.recentDays[6].isToday, true);

  // Grace window: active yesterday & day before, 0 today -> streak still 2
  const grace = calculateStudyStreak(
    [
      { date: '2026-11-20', minutes: 20, unitsCompleted: 0 },
      { date: '2026-11-21', minutes: 15, unitsCompleted: 0 },
      { date: '2026-11-22', minutes: 25, unitsCompleted: 1 },
      { date: '2026-11-23', minutes: 10, unitsCompleted: 0 },
      { date: '2026-11-26', minutes: 18, unitsCompleted: 0 },
      { date: '2026-11-27', minutes: 22, unitsCompleted: 0 },
      { date: '2026-11-28', minutes: 0, unitsCompleted: 0 },
    ],
    'en',
    anchor
  );
  assert.equal(grace.currentStreak, 2);
  assert.equal(grace.longestStreak, 4);
  assert.equal(grace.studiedToday, false);

  // Broken streak: last activity 2 days ago -> current streak 0
  const broken = calculateStudyStreak(
    [{ date: '2026-11-26', minutes: 20, unitsCompleted: 0 }],
    'en',
    anchor
  );
  assert.equal(broken.currentStreak, 0);
  assert.equal(broken.longestStreak, 1);
});

test('buildUnitCompletionTimeline tracks cumulative completed units per language chronologically', async () => {
  const { buildUnitCompletionTimeline } = await import('./analyticsEngine');
  const anchor = new Date(2026, 10, 28); // 2026-11-28

  const { points, milestones } = buildUnitCompletionTimeline({
    completedUnits: ['en-u1', 'tr-u1', 'de-u1', 'de-u2'],
    quizHistory: [
      {
        unitId: 'en-u1',
        lang: 'en',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-06T12:00:00.000Z',
      },
      {
        unitId: 'tr-u1',
        lang: 'tr',
        score: 5,
        total: 5,
        accuracy: 100,
        completedAt: '2026-11-17T12:00:00.000Z',
      },
      {
        unitId: 'de-u1',
        lang: 'de',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-22T12:00:00.000Z',
      },
      {
        unitId: 'de-u2',
        lang: 'de',
        score: 5,
        total: 5,
        accuracy: 100,
        completedAt: '2026-11-27T12:00:00.000Z',
      },
    ],
    uiLang: 'en',
    days: 30,
    anchorDate: anchor,
  });

  assert.equal(points.length, 30);
  const last = points[points.length - 1];
  assert.equal(last.en, 1);
  assert.equal(last.tr, 1);
  assert.equal(last.de, 2);
  assert.equal(last.ru, 0);
  assert.equal(last.total, 4);

  assert.equal(milestones.length, 4);
  assert.deepEqual(
    milestones.map((m) => m.unitId),
    ['en-u1', 'tr-u1', 'de-u1', 'de-u2']
  );

  for (let i = 1; i < points.length; i += 1) {
    assert.ok(points[i].total >= points[i - 1].total);
    assert.ok(points[i].de >= points[i - 1].de);
  }
});

test('buildRetentionRateSeries computes monotonic retention growth from reviewed SRS intervals', async () => {
  const { buildRetentionRateSeries, computeIntervalRetentionScore } = await import(
    './analyticsEngine'
  );
  const anchor = new Date(2026, 10, 28, 12, 0, 0);

  // Higher interval days strictly improve retention score
  assert.ok(
    computeIntervalRetentionScore(1, 2.5) < computeIntervalRetentionScore(3, 2.55)
  );
  assert.ok(
    computeIntervalRetentionScore(3, 2.55) < computeIntervalRetentionScore(7, 2.7)
  );
  assert.ok(
    computeIntervalRetentionScore(7, 2.7) < computeIntervalRetentionScore(15, 2.9)
  );

  // Empty or unreviewed deck cleanly returns 0% with 7 checkpoints
  const unreviewed = buildRetentionRateSeries({
    notes: [
      {
        id: 'n1',
        lang: 'de',
        source: 'lesson',
        front: 'Hallo',
        back: 'Merhaba',
        intervalDays: 1,
        easeFactor: 2.5,
        repetitions: 0,
        nextReviewAt: new Date(anchor.getTime() - 1000).toISOString(),
        createdAt: new Date(anchor.getTime() - 86400_000).toISOString(),
      },
    ],
    uiLang: 'en',
    anchorDate: anchor,
  });
  assert.equal(unreviewed.points.length, 7);
  assert.equal(unreviewed.currentRate, 0);
  assert.equal(unreviewed.reviewedCount, 0);

  // Reviewed cards with growing intervals produce an upward retention curve
  const reviewed = buildRetentionRateSeries({
    notes: [
      {
        id: 'n1',
        lang: 'de',
        source: 'lesson',
        front: 'Ich möchte einen Kaffee',
        back: 'Bir kahve istiyorum',
        intervalDays: 7,
        easeFactor: 2.75,
        repetitions: 3,
        nextReviewAt: new Date(anchor.getTime() + 6 * 86400_000).toISOString(),
        createdAt: new Date(anchor.getTime() - 10 * 86400_000).toISOString(),
      },
      {
        id: 'n2',
        lang: 'en',
        source: 'chat',
        front: 'Could we get the bill?',
        back: 'Hesabı alabilir miyiz?',
        intervalDays: 3,
        easeFactor: 2.6,
        repetitions: 2,
        nextReviewAt: new Date(anchor.getTime() + 2 * 86400_000).toISOString(),
        createdAt: new Date(anchor.getTime() - 7 * 86400_000).toISOString(),
      },
    ],
    uiLang: 'tr',
    anchorDate: anchor,
  });

  assert.equal(reviewed.points.length, 7);
  assert.equal(reviewed.reviewedCount, 2);
  assert.equal(reviewed.avgIntervalDays, 5);
  assert.ok(reviewed.currentRate >= 75 && reviewed.currentRate <= 99);
  assert.ok(reviewed.deltaPct > 0);
  for (let i = 1; i < reviewed.points.length; i += 1) {
    assert.ok(
      reviewed.points[i].retentionRate >= reviewed.points[i - 1].retentionRate,
      'retention curve should rise monotonically as card intervals grow'
    );
  }
});

test('calculateDailyGoalProgress computes today progress accurately for 10, 20, and 30 min targets', async () => {
  const { calculateDailyGoalProgress, normalizeDailyGoalMinutes } = await import(
    './analyticsEngine'
  );
  const anchor = new Date(2026, 10, 28); // 2026-11-28
  const seeded = createInitialStudyLog(anchor); // today has 18 min

  // With 20 min target: 18/20 = 90%, 2 min left, not reached
  const target20 = calculateDailyGoalProgress(seeded, 20, anchor);
  assert.equal(target20.minutesToday, 18);
  assert.equal(target20.targetMinutes, 20);
  assert.equal(target20.percentage, 90);
  assert.equal(target20.remainingMinutes, 2);
  assert.equal(target20.goalReached, false);

  // With 10 min target: 18/10 -> capped at 100%, 0 remaining, reached
  const target10 = calculateDailyGoalProgress(seeded, 10, anchor);
  assert.equal(target10.percentage, 100);
  assert.equal(target10.remainingMinutes, 0);
  assert.equal(target10.goalReached, true);

  // With 30 min target: 18/30 = 60%, 12 remaining, not reached
  const target30 = calculateDailyGoalProgress(seeded, 30, anchor);
  assert.equal(target30.percentage, 60);
  assert.equal(target30.remainingMinutes, 12);
  assert.equal(target30.goalReached, false);

  // Empty log for today -> 0%
  const emptyToday = calculateDailyGoalProgress(
    [{ date: '2026-11-27', minutes: 25, unitsCompleted: 1 }],
    20,
    anchor
  );
  assert.equal(emptyToday.minutesToday, 0);
  assert.equal(emptyToday.percentage, 0);
  assert.equal(emptyToday.remainingMinutes, 20);
  assert.equal(emptyToday.goalReached, false);

  // Fallback normalization
  assert.equal(normalizeDailyGoalMinutes(15), 20);
  assert.equal(normalizeDailyGoalMinutes(30), 30);
});


