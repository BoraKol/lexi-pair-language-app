import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_UNITS } from '../../infrastructure/data/curriculum';
import {
  computeNextLanguageMilestone,
  countCompletedUnitsInLanguage,
  detectStreakMilestone,
  detectUnitCompletionMilestone,
  formatMilestoneCopy,
} from './milestones';

test('detectUnitCompletionMilestone triggers single-language-five when completing the 5th unit in one language', () => {
  const prev = ['de-u1', 'de-u2', 'de-u3', 'de-u4'];
  const next = ['de-u1', 'de-u2', 'de-u3', 'de-u4', 'de-u5'];

  assert.equal(countCompletedUnitsInLanguage(next, 'de', ALL_UNITS), 5);

  const milestone = detectUnitCompletionMilestone({
    prevCompletedUnits: prev,
    nextCompletedUnits: next,
    unitLang: 'de',
    allUnits: ALL_UNITS,
  });

  assert.ok(milestone);
  assert.equal(milestone.kind, 'single-language-five');
  assert.equal(milestone.lang, 'de');
  assert.equal(milestone.count, 5);

  const trCopy = formatMilestoneCopy(milestone, 'tr');
  assert.match(trCopy.title, /Almanca/);
  assert.match(trCopy.title, /5 ünite/);

  const enCopy = formatMilestoneCopy(milestone, 'en');
  assert.match(enCopy.title, /5 German units/);
});

test('detectUnitCompletionMilestone does not re-trigger when retaking an already completed unit', () => {
  const completed = ['de-u1', 'de-u2', 'de-u3', 'de-u4', 'de-u5'];

  const milestone = detectUnitCompletionMilestone({
    prevCompletedUnits: completed,
    nextCompletedUnits: completed,
    unitLang: 'de',
    allUnits: ALL_UNITS,
  });

  assert.equal(milestone, null);
});

test('detectUnitCompletionMilestone triggers single-language-complete when finishing all 3 units in a language', () => {
  const prev = ['en-u1', 'tr-u1', 'de-u1', 'de-u2'];
  const next = ['en-u1', 'tr-u1', 'de-u1', 'de-u2', 'de-u3'];

  const milestone = detectUnitCompletionMilestone({
    prevCompletedUnits: prev,
    nextCompletedUnits: next,
    unitLang: 'de',
    allUnits: ALL_UNITS,
  });

  assert.ok(milestone);
  assert.equal(milestone.kind, 'single-language-complete');
  assert.equal(milestone.lang, 'de');
  assert.equal(milestone.count, 3);
  assert.equal(milestone.total, 3);
});

test('detectUnitCompletionMilestone triggers overall-five-units when reaching 5 total units across languages', () => {
  const prev = ['en-u1', 'en-u2', 'tr-u1', 'de-u1'];
  const next = ['en-u1', 'en-u2', 'tr-u1', 'de-u1', 'ru-u1'];

  const milestone = detectUnitCompletionMilestone({
    prevCompletedUnits: prev,
    nextCompletedUnits: next,
    unitLang: 'ru',
    allUnits: ALL_UNITS,
  });

  assert.ok(milestone);
  assert.equal(milestone.kind, 'overall-five-units');
  assert.equal(milestone.count, 5);
});

test('detectUnitCompletionMilestone triggers overall-all-complete when finishing the entire curriculum', () => {
  const allIds = ALL_UNITS.map((u) => u.id);
  const prev = allIds.slice(0, -1);
  const lastUnit = ALL_UNITS[ALL_UNITS.length - 1];

  const milestone = detectUnitCompletionMilestone({
    prevCompletedUnits: prev,
    nextCompletedUnits: allIds,
    unitLang: lastUnit.lang,
    allUnits: ALL_UNITS,
  });

  assert.ok(milestone);
  assert.equal(milestone.kind, 'overall-all-complete');
  assert.equal(milestone.count, ALL_UNITS.length);
});

test('detectUnitCompletionMilestone returns null for regular non-milestone progress', () => {
  const prev = ['en-u1', 'tr-u1', 'de-u1'];
  const next = ['en-u1', 'tr-u1', 'de-u1', 'de-u2'];

  const milestone = detectUnitCompletionMilestone({
    prevCompletedUnits: prev,
    nextCompletedUnits: next,
    unitLang: 'de',
    allUnits: ALL_UNITS,
  });

  assert.equal(milestone, null);
});

test('detectStreakMilestone triggers strictly when crossing 7, 14, or 30 consecutive days', () => {
  assert.equal(detectStreakMilestone(5, 6), null);
  assert.equal(detectStreakMilestone(7, 7), null);

  const week = detectStreakMilestone(6, 7);
  assert.ok(week);
  assert.equal(week.kind, 'streak-milestone');
  assert.equal(week.count, 7);

  const month = detectStreakMilestone(29, 30);
  assert.ok(month);
  assert.equal(month.kind, 'streak-milestone');
  assert.equal(month.count, 30);
});

test('computeNextLanguageMilestone calculates remaining units and next unit for active language', () => {
  const trProgress = computeNextLanguageMilestone({
    targetLang: 'de',
    completedUnits: ['en-u1', 'tr-u1', 'de-u1'],
    allUnits: ALL_UNITS,
    uiLang: 'tr',
  });

  assert.equal(trProgress.currentCount, 1);
  assert.equal(trProgress.targetCount, 3);
  assert.equal(trProgress.remainingUnits, 2);
  assert.equal(trProgress.progressPct, 33);
  assert.equal(trProgress.isLanguageComplete, false);
  assert.equal(trProgress.nextUnit?.id, 'de-u2');
  assert.match(trProgress.title, /Almanca/);

  const enCompleted = computeNextLanguageMilestone({
    targetLang: 'de',
    completedUnits: ['de-u1', 'de-u2', 'de-u3'],
    allUnits: ALL_UNITS,
    uiLang: 'en',
  });

  assert.equal(enCompleted.isLanguageComplete, true);
  assert.equal(enCompleted.remainingUnits, 0);
  assert.equal(enCompleted.progressPct, 100);
  assert.equal(enCompleted.nextUnit, null);
  assert.match(enCompleted.title, /All German units completed/);
});

