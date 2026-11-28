import type { UiLang, Unit } from '../types/language';

export type UnitMatchSource = 'title' | 'grammar' | 'both' | null;

export interface UnitSearchMatch {
  unit: Unit;
  matchedIn: UnitMatchSource;
  matchedGrammarTopic: string | null;
}

/**
 * Unicode-safe, Turkish- and diacritic-tolerant normalizer for unit search.
 * Preserves Cyrillic characters while normalizing Latin diacritics and ß.
 */
export function normalizeSearchText(value: string): string {
  return value
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/ß/g, 'ss')
    .replace(/Ё|ё/g, 'е')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeQuery(query: string): string[] {
  const normalized = normalizeSearchText(query).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (!normalized) return [];
  return normalized.split(/\s+/).filter(Boolean);
}

function haystackWords(normalizedHaystack: string): string[] {
  return normalizedHaystack
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function matchesToken(normalizedHaystack: string, words: string[], token: string): boolean {
  if (token.length <= 2) {
    return words.some((word) => word.startsWith(token));
  }
  return normalizedHaystack.includes(token);
}

/**
 * Filters active target-language units by unit title, subtitle, CEFR level,
 * or grammar topics (grammar card title, summary, point headings, explanations, formulas).
 */
export function filterUnitsByQuery(
  units: Unit[],
  query: string,
  uiLang: UiLang
): UnitSearchMatch[] {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return units.map((unit) => ({
      unit,
      matchedIn: null,
      matchedGrammarTopic: null,
    }));
  }

  const results: UnitSearchMatch[] = [];

  for (const unit of units) {
    const titleFields = [
      unit.title[uiLang],
      unit.title.tr,
      unit.title.en,
      unit.subtitle[uiLang],
      unit.subtitle.tr,
      unit.subtitle.en,
      unit.level,
      `unit 0${unit.order}`,
      `unit ${unit.order}`,
      `ünite 0${unit.order}`,
      `ünite ${unit.order}`,
    ];
    const titleHaystack = normalizeSearchText(titleFields.join(' '));
    const titleWords = haystackWords(titleHaystack);

    const grammarPointTexts = unit.grammar.points.map((point) => {
      const haystack = normalizeSearchText(
        [
          point.heading[uiLang],
          point.heading.tr,
          point.heading.en,
          point.explanation[uiLang],
          point.explanation.tr,
          point.explanation.en,
          point.formula ?? '',
        ].join(' ')
      );
      return {
        heading: point.heading[uiLang],
        haystack,
        words: haystackWords(haystack),
      };
    });

    const grammarHaystack = normalizeSearchText(
      [
        unit.grammar.title[uiLang],
        unit.grammar.title.tr,
        unit.grammar.title.en,
        unit.grammar.summary[uiLang],
        unit.grammar.summary.tr,
        unit.grammar.summary.en,
        ...grammarPointTexts.map((p) => p.haystack),
      ].join(' ')
    );
    const grammarWords = haystackWords(grammarHaystack);

    const combinedHaystack = `${titleHaystack} ${grammarHaystack}`;
    const combinedWords = [...titleWords, ...grammarWords];

    const matchesAllTokens = tokens.every((token) =>
      matchesToken(combinedHaystack, combinedWords, token)
    );
    if (!matchesAllTokens) continue;

    const matchesTitle = tokens.some((token) =>
      matchesToken(titleHaystack, titleWords, token)
    );
    const matchesGrammar = tokens.some((token) =>
      matchesToken(grammarHaystack, grammarWords, token)
    );

    let matchedIn: UnitMatchSource = 'title';
    if (matchesTitle && matchesGrammar) {
      matchedIn = 'both';
    } else if (matchesGrammar) {
      matchedIn = 'grammar';
    }

    let matchedGrammarTopic: string | null = null;
    if (matchesGrammar) {
      const specificPoint = grammarPointTexts.find((point) =>
        tokens.some((token) => matchesToken(point.haystack, point.words, token))
      );
      matchedGrammarTopic = specificPoint ? specificPoint.heading : unit.grammar.title[uiLang];
    }

    results.push({
      unit,
      matchedIn,
      matchedGrammarTopic,
    });
  }

  return results;
}
