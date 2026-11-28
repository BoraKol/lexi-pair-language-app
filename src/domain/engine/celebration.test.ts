import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_UNITS } from '../../infrastructure/data/curriculum';
import {
  STUDIO_CONFETTI_COLORS,
  buildSubtleConfettiPieces,
  didJustCompleteLanguage,
  getLanguageCompletionCounts,
} from './celebration';

test('didJustCompleteLanguage triggers strictly when transitioning to 100% of a language', () => {
  const result = didJustCompleteLanguage({
    prevCompletedUnits: ['de-u1', 'de-u2'],
    nextCompletedUnits: ['de-u1', 'de-u2', 'de-u3'],
    lang: 'de',
    allUnits: ALL_UNITS,
  });
  assert.equal(result, true);
});

test('didJustCompleteLanguage does not trigger on partial progress (1/3 -> 2/3)', () => {
  const result = didJustCompleteLanguage({
    prevCompletedUnits: ['de-u1'],
    nextCompletedUnits: ['de-u1', 'de-u2'],
    lang: 'de',
    allUnits: ALL_UNITS,
  });
  assert.equal(result, false);
});

test('didJustCompleteLanguage does not re-trigger when retaking an already completed unit', () => {
  const result = didJustCompleteLanguage({
    prevCompletedUnits: ['de-u1', 'de-u2', 'de-u3'],
    nextCompletedUnits: ['de-u1', 'de-u2', 'de-u3', 'de-u3'],
    lang: 'de',
    allUnits: ALL_UNITS,
  });
  assert.equal(result, false);
});

test('didJustCompleteLanguage ignores units completed in other languages', () => {
  const result = didJustCompleteLanguage({
    prevCompletedUnits: ['de-u1', 'de-u2', 'en-u1', 'en-u2'],
    nextCompletedUnits: ['de-u1', 'de-u2', 'en-u1', 'en-u2', 'en-u3'],
    lang: 'de',
    allUnits: ALL_UNITS,
  });
  assert.equal(result, false);

  const enResult = didJustCompleteLanguage({
    prevCompletedUnits: ['de-u1', 'de-u2', 'en-u1', 'en-u2'],
    nextCompletedUnits: ['de-u1', 'de-u2', 'en-u1', 'en-u2', 'en-u3'],
    lang: 'en',
    allUnits: ALL_UNITS,
  });
  assert.equal(enResult, true);
});

test('getLanguageCompletionCounts reports deduplicated completed and total counts', () => {
  const counts = getLanguageCompletionCounts({
    completedUnits: ['de-u1', 'de-u1', 'de-u2', 'tr-u1'],
    lang: 'de',
    allUnits: ALL_UNITS,
  });
  assert.deepEqual(counts, { completed: 2, total: 3 });
});

test('buildSubtleConfettiPieces generates deterministic, bounded studio-palette particles', () => {
  const first = buildSubtleConfettiPieces(24);
  const second = buildSubtleConfettiPieces(24);

  assert.equal(first.length, 24);
  assert.deepEqual(first, second);

  const allowedColors = new Set<string>(STUDIO_CONFETTI_COLORS);
  for (const piece of first) {
    assert.ok(allowedColors.has(piece.color), `Unexpected color ${piece.color}`);
    assert.ok(piece.leftPct >= 8 && piece.leftPct <= 92);
    assert.ok(piece.fallY >= 140 && piece.fallY <= 270);
    assert.ok(piece.durationSec >= 1.8 && piece.durationSec <= 2.7);
    assert.ok(piece.delaySec >= 0 && piece.delaySec <= 0.5);
  }

  assert.equal(buildSubtleConfettiPieces(0).length, 0);
  assert.equal(buildSubtleConfettiPieces(999).length, 48);
});
