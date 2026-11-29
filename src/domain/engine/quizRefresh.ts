import type { LangCode, QuizAttempt, QuizQuestion, Unit } from '../types/language';
import { evaluateQuizAnswer, normalizeQuizAnswer } from './quizEvaluation';

export const QUIZ_REFRESH_STALE_DAYS = 7;
export const RAPID_FIRE_QUESTION_COUNT = 3;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface StaleUnitCandidate {
  unit: Unit;
  daysSinceLastVisit: number;
  lastVisitedAt: string | null;
  matchesActiveLang: boolean;
}

export function findStaleCompletedUnits(params: {
  completedUnits: string[];
  quizHistory: QuizAttempt[];
  allUnits: Unit[];
  targetLang?: LangCode;
  staleAfterDays?: number;
  now?: Date;
}): StaleUnitCandidate[] {
  const {
    completedUnits,
    quizHistory,
    allUnits,
    targetLang,
    staleAfterDays = QUIZ_REFRESH_STALE_DAYS,
    now = new Date(),
  } = params;

  if (completedUnits.length === 0) return [];

  const completedSet = new Set(completedUnits);
  const nowMs = now.getTime();

  const latestVisitByUnit = new Map<string, { ms: number; iso: string }>();
  for (const attempt of quizHistory) {
    const parsedMs = Date.parse(attempt.completedAt);
    if (Number.isNaN(parsedMs)) continue;
    const prev = latestVisitByUnit.get(attempt.unitId);
    if (!prev || parsedMs > prev.ms) {
      latestVisitByUnit.set(attempt.unitId, { ms: parsedMs, iso: attempt.completedAt });
    }
  }

  const candidates: StaleUnitCandidate[] = [];

  for (const unit of allUnits) {
    if (targetLang && unit.lang !== targetLang) continue;
    if (!completedSet.has(unit.id)) continue;
    if (unit.quiz.length === 0) continue;

    const latest = latestVisitByUnit.get(unit.id);
    const daysSinceLastVisit = latest
      ? Math.max(0, Math.floor((nowMs - latest.ms) / DAY_MS))
      : staleAfterDays + 1;

    if (daysSinceLastVisit > staleAfterDays) {
      candidates.push({
        unit,
        daysSinceLastVisit,
        lastVisitedAt: latest?.iso ?? null,
        matchesActiveLang: targetLang ? unit.lang === targetLang : true,
      });
    }
  }

  candidates.sort((a, b) => {
    if (a.matchesActiveLang !== b.matchesActiveLang) {
      return a.matchesActiveLang ? -1 : 1;
    }
    return b.daysSinceLastVisit - a.daysSinceLastVisit || a.unit.order - b.unit.order;
  });

  return candidates;
}

export function pickRapidFireQuestions(
  unit: Unit,
  count: number = RAPID_FIRE_QUESTION_COUNT
): QuizQuestion[] {
  const targetCount = Math.min(Math.max(1, count), unit.quiz.length);
  if (unit.quiz.length <= targetCount) {
    return [...unit.quiz];
  }

  const picked: QuizQuestion[] = [];
  const usedIds = new Set<string>();
  const preferredTypes: QuizQuestion['type'][] = [
    'multiple-choice',
    'fill-blank',
    'sentence-builder',
  ];

  for (const qType of preferredTypes) {
    if (picked.length >= targetCount) break;
    const match = unit.quiz.find((q) => q.type === qType && !usedIds.has(q.id));
    if (match) {
      picked.push(match);
      usedIds.add(match.id);
    }
  }

  for (const q of unit.quiz) {
    if (picked.length >= targetCount) break;
    if (!usedIds.has(q.id)) {
      picked.push(q);
      usedIds.add(q.id);
    }
  }

  return picked;
}

export const normalizeQuizRefreshAnswer = normalizeQuizAnswer;
export const checkQuizRefreshAnswer = evaluateQuizAnswer;
