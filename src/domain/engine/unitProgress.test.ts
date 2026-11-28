import test from 'node:test';
import assert from 'node:assert/strict';
import type { QuizAttempt } from '../types/language';
import { computeUnitQuizProgress } from './unitProgress';

test('computeUnitQuizProgress returns 0% not-started for unattempted incomplete units', () => {
  const result = computeUnitQuizProgress('de-u2', [], false);
  assert.equal(result.percentage, 0);
  assert.equal(result.hasAttempts, false);
  assert.equal(result.attemptsCount, 0);
  assert.equal(result.status, 'not-started');
});

test('computeUnitQuizProgress picks highest quiz accuracy across multiple attempts', () => {
  const history: QuizAttempt[] = [
    {
      unitId: 'de-u1',
      lang: 'de',
      score: 3,
      total: 5,
      accuracy: 60,
      completedAt: '2026-11-20T10:00:00.000Z',
    },
    {
      unitId: 'de-u1',
      lang: 'de',
      score: 4,
      total: 5,
      accuracy: 80,
      completedAt: '2026-11-24T10:00:00.000Z',
    },
    {
      unitId: 'de-u2',
      lang: 'de',
      score: 2,
      total: 5,
      accuracy: 40,
      completedAt: '2026-11-25T10:00:00.000Z',
    },
  ];

  const u1 = computeUnitQuizProgress('de-u1', history, true);
  assert.equal(u1.percentage, 80);
  assert.equal(u1.hasAttempts, true);
  assert.equal(u1.attemptsCount, 2);
  assert.equal(u1.bestScore, 4);
  assert.equal(u1.bestTotal, 5);
  assert.equal(u1.status, 'mastered');

  const u2 = computeUnitQuizProgress('de-u2', history, false);
  assert.equal(u2.percentage, 40);
  assert.equal(u2.status, 'in-progress');
  assert.equal(u2.bestScore, 2);
  assert.equal(u2.bestTotal, 5);
});

test('computeUnitQuizProgress clamps out-of-range accuracy and handles completed unit without history', () => {
  const completedFallback = computeUnitQuizProgress('tr-u1', [], true);
  assert.equal(completedFallback.percentage, 100);
  assert.equal(completedFallback.status, 'mastered');

  const clamped = computeUnitQuizProgress(
    'en-u1',
    [
      {
        unitId: 'en-u1',
        lang: 'en',
        score: 5,
        total: 5,
        accuracy: 120,
        completedAt: '2026-11-25T10:00:00.000Z',
      },
    ],
    true
  );
  assert.equal(clamped.percentage, 100);
});
