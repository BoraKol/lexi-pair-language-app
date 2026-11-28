import type { LangCode, Unit } from '../types/language';
import { countCompletedUnitsInLanguage } from './milestones';

export const STUDIO_CONFETTI_COLORS = [
  '#0F766E',
  '#14B8A6',
  '#047857',
  '#D97706',
  '#F59E0B',
] as const;

export type StudioConfettiColor = (typeof STUDIO_CONFETTI_COLORS)[number];

export interface ConfettiPiece {
  id: number;
  leftPct: number;
  widthPx: number;
  heightPx: number;
  borderRadius: string;
  color: StudioConfettiColor;
  driftX: number;
  fallY: number;
  initialRotate: number;
  endRotate: number;
  delaySec: number;
  durationSec: number;
}

export interface LanguageCompletionCounts {
  completed: number;
  total: number;
}

/**
 * Returns completed and total unit counts for a given language track.
 */
export function getLanguageCompletionCounts(params: {
  completedUnits: string[];
  lang: LangCode;
  allUnits: Unit[];
}): LanguageCompletionCounts {
  const { completedUnits, lang, allUnits } = params;
  const total = allUnits.filter((unit) => unit.lang === lang).length;
  const completed = Math.min(
    total,
    countCompletedUnitsInLanguage(completedUnits, lang, allUnits)
  );
  return { completed, total };
}

/**
 * Returns true strictly when a completion transition finishes the final remaining unit
 * in a language track (prev < total && next >= total), preventing re-triggers on retakes.
 */
export function didJustCompleteLanguage(params: {
  prevCompletedUnits: string[];
  nextCompletedUnits: string[];
  lang: LangCode;
  allUnits: Unit[];
}): boolean {
  const { prevCompletedUnits, nextCompletedUnits, lang, allUnits } = params;
  const totalLangUnits = allUnits.filter((unit) => unit.lang === lang).length;
  if (totalLangUnits <= 0) return false;

  const prevCount = countCompletedUnitsInLanguage(prevCompletedUnits, lang, allUnits);
  const nextCount = countCompletedUnitsInLanguage(nextCompletedUnits, lang, allUnits);

  return prevCount < totalLangUnits && nextCount >= totalLangUnits;
}

/**
 * Generates a deterministic, restrained set of studio-palette confetti particles
 * designed for subtle motion without visual noise.
 */
export function buildSubtleConfettiPieces(count = 24): ConfettiPiece[] {
  const safeCount = Math.max(0, Math.min(48, Math.floor(count)));
  const pieces: ConfettiPiece[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    // Golden-ratio distribution keeps horizontal placement balanced without clumping
    const frac = (i * 0.61803398875) % 1;
    const leftPct = Math.round((8 + frac * 84) * 10) / 10;
    const isDot = i % 3 === 0;
    const widthPx = isDot ? 6 : 5 + (i % 3);
    const heightPx = isDot ? 6 : 10 + (i % 4);
    const color = STUDIO_CONFETTI_COLORS[i % STUDIO_CONFETTI_COLORS.length];

    const direction = i % 2 === 0 ? 1 : -1;
    const driftX = direction * (12 + ((i * 11) % 28));
    const fallY = 148 + ((i * 29) % 118);
    const initialRotate = (i * 37) % 180;
    const endRotate = initialRotate + direction * (110 + ((i * 23) % 130));
    const delaySec = Math.round(((i % 8) * 0.055) * 1000) / 1000;
    const durationSec = Math.round((1.85 + ((i * 7) % 8) * 0.1) * 100) / 100;

    pieces.push({
      id: i,
      leftPct,
      widthPx,
      heightPx,
      borderRadius: isDot ? '9999px' : '2px',
      color,
      driftX,
      fallY,
      initialRotate,
      endRotate,
      delaySec,
      durationSec,
    });
  }

  return pieces;
}
