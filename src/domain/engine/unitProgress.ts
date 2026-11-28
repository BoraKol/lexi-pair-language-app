import type { QuizAttempt } from '../types/language';

export type UnitQuizProgressStatus = 'not-started' | 'in-progress' | 'mastered';

export interface UnitQuizProgress {
  /** 0..100 integer completion percentage derived from the unit's best quiz score */
  percentage: number;
  hasAttempts: boolean;
  attemptsCount: number;
  bestScore: number | null;
  bestTotal: number | null;
  status: UnitQuizProgressStatus;
}

/**
 * Computes a unit's visual quiz completion percentage and status from quizHistory.
 * Uses the highest accuracy attempt for the unit, clamped cleanly to [0, 100].
 */
export function computeUnitQuizProgress(
  unitId: string,
  quizHistory: QuizAttempt[],
  isCompleted: boolean
): UnitQuizProgress {
  const attempts = quizHistory.filter((attempt) => attempt.unitId === unitId);

  if (attempts.length === 0) {
    if (isCompleted) {
      return {
        percentage: 100,
        hasAttempts: false,
        attemptsCount: 0,
        bestScore: null,
        bestTotal: null,
        status: 'mastered',
      };
    }

    return {
      percentage: 0,
      hasAttempts: false,
      attemptsCount: 0,
      bestScore: null,
      bestTotal: null,
      status: 'not-started',
    };
  }

  let best = attempts[0];
  for (let i = 1; i < attempts.length; i += 1) {
    const candidate = attempts[i];
    if (
      candidate.accuracy > best.accuracy ||
      (candidate.accuracy === best.accuracy && candidate.score > best.score)
    ) {
      best = candidate;
    }
  }

  const rawPct =
    Number.isFinite(best.accuracy)
      ? best.accuracy
      : best.total > 0
        ? (best.score / best.total) * 100
        : 0;
  const percentage = Math.max(0, Math.min(100, Math.round(rawPct)));

  return {
    percentage,
    hasAttempts: true,
    attemptsCount: attempts.length,
    bestScore: best.score,
    bestTotal: best.total,
    status: percentage >= 80 ? 'mastered' : 'in-progress',
  };
}
