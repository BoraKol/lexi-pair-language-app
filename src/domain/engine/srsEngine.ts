import type { SavedNote, SrsRating, UnitMission } from '../types/language';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Deterministic SM-2 inspired spaced-repetition scheduler.
 * - hard: resets interval to 1 day (or immediate same-day retry window of 0.25 day) and trims easeFactor
 * - good: progresses 1 -> 3 -> round(interval * easeFactor) days
 * - easy: accelerates progression 2 -> 6 -> round(interval * easeFactor * 1.3) days and raises easeFactor
 */
export function calculateNextReview(
  note: Pick<SavedNote, 'intervalDays' | 'easeFactor' | 'repetitions'>,
  rating: SrsRating,
  nowMs: number = Date.now()
): { intervalDays: number; easeFactor: number; repetitions: number; nextReviewAt: string } {
  const currentEase = Math.max(1.3, note.easeFactor || 2.5);
  const currentReps = Math.max(0, note.repetitions || 0);
  const currentInterval = Math.max(0, note.intervalDays || 0);

  let nextInterval: number;
  let nextEase: number;
  let nextReps: number;

  if (rating === 'hard') {
    nextReps = 0;
    nextInterval = 1;
    nextEase = Math.max(1.3, Number((currentEase - 0.2).toFixed(2)));
  } else if (rating === 'good') {
    nextReps = currentReps + 1;
    if (nextReps === 1) {
      nextInterval = 1;
    } else if (nextReps === 2) {
      nextInterval = 3;
    } else {
      nextInterval = Math.max(4, Math.round(currentInterval * currentEase));
    }
    nextEase = Number(Math.min(3.0, currentEase + 0.05).toFixed(2));
  } else {
    // easy
    nextReps = currentReps + 1;
    if (nextReps === 1) {
      nextInterval = 3;
    } else if (nextReps === 2) {
      nextInterval = 7;
    } else {
      nextInterval = Math.max(8, Math.round(currentInterval * currentEase * 1.3));
    }
    nextEase = Number(Math.min(3.2, currentEase + 0.15).toFixed(2));
  }

  return {
    intervalDays: nextInterval,
    easeFactor: nextEase,
    repetitions: nextReps,
    nextReviewAt: new Date(nowMs + nextInterval * DAY_MS).toISOString(),
  };
}

/**
 * Returns notes sorted with overdue/due items first, followed by earliest upcoming review.
 */
export function sortNotesForReview(notes: SavedNote[], nowMs: number = Date.now()): SavedNote[] {
  return [...notes].sort((a, b) => {
    const aDue = new Date(a.nextReviewAt).getTime() <= nowMs;
    const bDue = new Date(b.nextReviewAt).getTime() <= nowMs;
    if (aDue && !bDue) return -1;
    if (!aDue && bDue) return 1;
    return new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime();
  });
}

export const REVIEW_BADGE_THRESHOLD = 5;

export function countDueNotes(notes: SavedNote[], nowMs: number = Date.now()): number {
  return notes.filter((n) => {
    const ts = Date.parse(n.nextReviewAt);
    return !Number.isNaN(ts) && ts <= nowMs;
  }).length;
}

/**
 * Returns true when the learner has strictly more than `threshold` (default 5)
 * notes currently due for spaced-repetition review.
 */
export function shouldShowReviewBadge(
  notes: SavedNote[],
  nowMs: number = Date.now(),
  threshold: number = REVIEW_BADGE_THRESHOLD
): boolean {
  return countDueNotes(notes, nowMs) > threshold;
}

/**
 * Normalizes text for multi-script mission keyword matching across TR, EN, DE, RU.
 * Handles Turkish dotted/dotless I, German ß -> ss, and strips punctuation.
 */
export function normalizeForMatching(text: string): string {
  return text
    .replace(/İ/g, 'i')
    .toLowerCase()
    .replace(/\u0307/g, '')
    .replace(/ß/g, 'ss')
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Detects which unit mission target vocabulary items have been used across
 * the learner's sent chat messages.
 */
export function evaluateMissionProgress(
  mission: UnitMission,
  learnerMessages: string[]
): {
  matchedLabels: string[];
  totalTargets: number;
  messageCount: number;
  isComplete: boolean;
} {
  const combined = normalizeForMatching(learnerMessages.join(' '));
  const matchedLabels: string[] = [];

  for (const target of mission.targetWords) {
    const matched = target.tokens.some((tok) => {
      const normalizedTok = normalizeForMatching(tok);
      if (!normalizedTok) return false;
      // Support both multi-word phrase match and word/prefix match for agglutinative Turkish/Russian cases
      if (normalizedTok.includes(' ')) {
        return combined.includes(normalizedTok);
      }
      const words = combined.split(' ');
      return words.some((w) => w === normalizedTok || (normalizedTok.length >= 4 && w.startsWith(normalizedTok)));
    });
    if (matched) {
      matchedLabels.push(target.label);
    }
  }

  const totalTargets = mission.targetWords.length;
  const requiredWords = Math.min(3, totalTargets);
  const isComplete =
    matchedLabels.length >= requiredWords && learnerMessages.length >= Math.min(3, mission.minMessages);

  return {
    matchedLabels,
    totalTargets,
    messageCount: learnerMessages.length,
    isComplete,
  };
}
