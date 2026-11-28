import type { LangCode, Unit } from '../../domain/types/language';
import { GERMAN_UNITS } from './curriculumDe';
import { RUSSIAN_UNITS } from './curriculumRu';
import { ENGLISH_UNITS } from './curriculumEn';
import { TURKISH_UNITS } from './curriculumTr';

export const CURRICULUM_BY_LANG: Record<LangCode, Unit[]> = {
  de: GERMAN_UNITS,
  ru: RUSSIAN_UNITS,
  en: ENGLISH_UNITS,
  tr: TURKISH_UNITS,
};

export const ALL_UNITS: Unit[] = [
  ...GERMAN_UNITS,
  ...RUSSIAN_UNITS,
  ...ENGLISH_UNITS,
  ...TURKISH_UNITS,
];

export function getUnitsByLang(lang: LangCode): Unit[] {
  return CURRICULUM_BY_LANG[lang] ?? GERMAN_UNITS;
}

export function getUnitById(unitId: string): Unit | undefined {
  return ALL_UNITS.find((u) => u.id === unitId);
}
