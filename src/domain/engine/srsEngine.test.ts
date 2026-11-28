import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNextReview,
  countDueNotes,
  evaluateMissionProgress,
  normalizeForMatching,
  sortNotesForReview,
} from './srsEngine';
import type { SavedNote, UnitMission } from '../types/language';

const FIXED_NOW = Date.parse('2026-11-28T12:00:00.000Z');

test('calculateNextReview scales intervals deterministically for hard, good, and easy', () => {
  const base = { intervalDays: 1, easeFactor: 2.5, repetitions: 0 };

  const firstGood = calculateNextReview(base, 'good', FIXED_NOW);
  assert.equal(firstGood.intervalDays, 1);
  assert.equal(firstGood.repetitions, 1);

  const secondGood = calculateNextReview(firstGood, 'good', FIXED_NOW);
  assert.equal(secondGood.intervalDays, 3);
  assert.equal(secondGood.repetitions, 2);

  const thirdGood = calculateNextReview(secondGood, 'good', FIXED_NOW);
  assert.ok(thirdGood.intervalDays >= 7);

  const resetHard = calculateNextReview(thirdGood, 'hard', FIXED_NOW);
  assert.equal(resetHard.intervalDays, 1);
  assert.equal(resetHard.repetitions, 0);
  assert.ok(resetHard.easeFactor < thirdGood.easeFactor);

  const jumpEasy = calculateNextReview(base, 'easy', FIXED_NOW);
  assert.equal(jumpEasy.intervalDays, 3);
  assert.ok(jumpEasy.easeFactor > base.easeFactor);
});

test('sortNotesForReview prioritizes overdue notes before future notes', () => {
  const notes: SavedNote[] = [
    {
      id: 'future',
      lang: 'de',
      source: 'lesson',
      front: 'Tschüss',
      back: 'Hoşça kal',
      intervalDays: 5,
      easeFactor: 2.5,
      repetitions: 2,
      nextReviewAt: new Date(FIXED_NOW + 4 * 86400000).toISOString(),
      createdAt: new Date(FIXED_NOW).toISOString(),
    },
    {
      id: 'due',
      lang: 'de',
      source: 'lesson',
      front: 'Guten Tag',
      back: 'İyi günler',
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: new Date(FIXED_NOW - 1000).toISOString(),
      createdAt: new Date(FIXED_NOW).toISOString(),
    },
  ];

  const sorted = sortNotesForReview(notes, FIXED_NOW);
  assert.equal(sorted[0].id, 'due');
  assert.equal(countDueNotes(notes, FIXED_NOW), 1);
});

test('evaluateMissionProgress matches German, Turkish, and Russian Cyrillic target phrases', () => {
  assert.equal(normalizeForMatching('İstanbul, lütfen!'), 'istanbul lütfen');
  assert.equal(normalizeForMatching('Straße'), 'strasse');

  const mission: UnitMission = {
    title: { tr: 'Kafe Görevi', en: 'Café Mission' },
    instruction: { tr: '3 kalıp kullan', en: 'Use 3 phrases' },
    minMessages: 3,
    targetWords: [
      { label: 'Ich möchte', tokens: ['ich möchte', 'ich moechte'] },
      { label: 'Die Rechnung', tokens: ['rechnung'] },
      { label: 'bitte', tokens: ['bitte'] },
    ],
  };

  const progress = evaluateMissionProgress(mission, [
    'Hallo! Ich möchte einen Kaffee, bitte.',
    'Haben Sie auch Kuchen?',
    'Danke, die Rechnung bitte!',
  ]);

  assert.equal(progress.matchedLabels.length, 3);
  assert.equal(progress.isComplete, true);
});

test('shouldShowReviewBadge triggers strictly when more than 5 notes are due and clears after review', async () => {
  const { shouldShowReviewBadge } = await import('./srsEngine');
  const makeNote = (id: string, offsetMs: number): SavedNote => ({
    id,
    lang: 'de',
    source: 'lesson',
    front: `Phrase ${id}`,
    back: `Meaning ${id}`,
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: new Date(FIXED_NOW + offsetMs).toISOString(),
    createdAt: new Date(FIXED_NOW - 86_400_000).toISOString(),
  });

  // 5 due notes + 2 future notes -> false (strictly > 5 required)
  const fiveDue: SavedNote[] = [
    makeNote('1', -60_000),
    makeNote('2', -50_000),
    makeNote('3', -40_000),
    makeNote('4', -30_000),
    makeNote('5', 0),
    makeNote('future-1', 86_400_000),
    makeNote('future-2', 2 * 86_400_000),
  ];
  assert.equal(countDueNotes(fiveDue, FIXED_NOW), 5);
  assert.equal(shouldShowReviewBadge(fiveDue, FIXED_NOW), false);

  // 6 due notes -> true
  const sixDue = [...fiveDue, makeNote('6', -10_000)];
  assert.equal(countDueNotes(sixDue, FIXED_NOW), 6);
  assert.equal(shouldShowReviewBadge(sixDue, FIXED_NOW), true);

  // After reviewing one due note with 'good', its nextReviewAt shifts to +1 day -> drops to 5 due -> false
  const reviewedPatch = calculateNextReview(sixDue[0], 'good', FIXED_NOW);
  const afterReview = sixDue.map((n, idx) => (idx === 0 ? { ...n, ...reviewedPatch } : n));
  assert.equal(countDueNotes(afterReview, FIXED_NOW), 5);
  assert.equal(shouldShowReviewBadge(afterReview, FIXED_NOW), false);
});
