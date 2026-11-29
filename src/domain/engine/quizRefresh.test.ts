import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkQuizRefreshAnswer,
  findStaleCompletedUnits,
  pickRapidFireQuestions,
} from './quizRefresh';
import { ALL_UNITS } from '../../infrastructure/data/curriculum';

test('findStaleCompletedUnits flags only completed units not revisited for more than 7 days', () => {
  const now = new Date('2026-11-28T12:00:00.000Z');

  const candidates = findStaleCompletedUnits({
    completedUnits: ['en-u1', 'tr-u1', 'de-u1', 'ru-u1'],
    quizHistory: [
      {
        unitId: 'en-u1',
        lang: 'en',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-06T12:00:00.000Z', // 22 days ago -> stale
      },
      {
        unitId: 'tr-u1',
        lang: 'tr',
        score: 5,
        total: 5,
        accuracy: 100,
        completedAt: '2026-11-21T12:00:00.000Z', // exactly 7 days ago -> still fresh
      },
      {
        unitId: 'de-u1',
        lang: 'de',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-27T12:00:00.000Z', // 1 day ago -> fresh
      },
      {
        unitId: 'ru-u1',
        lang: 'ru',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-19T12:00:00.000Z', // 9 days ago -> stale
      },
    ],
    allUnits: ALL_UNITS,
    targetLang: 'ru',
    now,
  });

  // Strictly > 7 days AND scoped to active targetLang 'ru': only ru-u1 (9d) is returned, excluding en-u1
  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].unit.id, 'ru-u1');
  assert.equal(candidates[0].daysSinceLastVisit, 9);
  assert.equal(candidates[0].matchesActiveLang, true);
});

test('findStaleCompletedUnits returns empty when active targetLang has no stale completed units even if other languages do', () => {
  const now = new Date('2026-11-28T12:00:00.000Z');

  const candidates = findStaleCompletedUnits({
    completedUnits: ['en-u1', 'de-u1'],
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
        unitId: 'de-u1',
        lang: 'de',
        score: 5,
        total: 5,
        accuracy: 100,
        completedAt: '2026-11-01T12:00:00.000Z',
      },
    ],
    allUnits: ALL_UNITS,
    targetLang: 'ru',
    now,
  });

  assert.equal(candidates.length, 0);
});

test('findStaleCompletedUnits clears a unit once a fresh attempt is logged', () => {
  const now = new Date('2026-11-28T12:00:00.000Z');

  const candidates = findStaleCompletedUnits({
    completedUnits: ['en-u1'],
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
        unitId: 'en-u1',
        lang: 'en',
        score: 3,
        total: 3,
        accuracy: 100,
        completedAt: '2026-11-28T11:55:00.000Z', // just refreshed
      },
    ],
    allUnits: ALL_UNITS,
    targetLang: 'en',
    now,
  });

  assert.equal(candidates.length, 0);
});

test('pickRapidFireQuestions selects 3 diverse questions and checkQuizRefreshAnswer validates answers', () => {
  const deUnit = ALL_UNITS.find((u) => u.id === 'de-u1');
  assert.ok(deUnit);

  const rapid = pickRapidFireQuestions(deUnit, 3);
  assert.equal(rapid.length, 3);

  const types = new Set(rapid.map((q) => q.type));
  assert.equal(types.size, 3, 'should sample multiple-choice, fill-blank, and sentence-builder');

  const fillBlankQ = rapid.find((q) => q.type === 'fill-blank');
  assert.ok(fillBlankQ);
  assert.equal(checkQuizRefreshAnswer(fillBlankQ, `  ${fillBlankQ.correctAnswer.toUpperCase()}  `), true);
  assert.equal(checkQuizRefreshAnswer(fillBlankQ, 'wrong-answer'), false);
});

test('findStaleCompletedUnits ignores incomplete units and treats completed units without timestamps as stale', () => {
  const now = new Date('2026-11-28T12:00:00.000Z');

  const candidates = findStaleCompletedUnits({
    completedUnits: ['de-u2'],
    quizHistory: [
      {
        unitId: 'en-u2', // NOT in completedUnits -> must be ignored even though > 7 days old
        lang: 'en',
        score: 2,
        total: 5,
        accuracy: 40,
        completedAt: '2026-10-01T12:00:00.000Z',
      },
    ],
    allUnits: ALL_UNITS,
    targetLang: 'de',
    now,
  });

  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].unit.id, 'de-u2');
  assert.equal(candidates[0].daysSinceLastVisit, 8);
  assert.equal(candidates[0].lastVisitedAt, null);
});
