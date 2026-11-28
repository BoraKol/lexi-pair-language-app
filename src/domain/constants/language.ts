import type { BilingualText, CefrLevel, LangCode, LearningGoal, UiLang } from '../types/language';

export const LANG_CODES: readonly LangCode[] = ['tr', 'en', 'de', 'ru'] as const;
export const FILTER_LANG_OPTIONS: readonly ('all' | LangCode)[] = ['all', ...LANG_CODES] as const;
export const CEFR_LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1'] as const;
export const LEARNING_GOALS: readonly LearningGoal[] = [
  'daily',
  'career',
  'travel',
  'academic',
] as const;

export const EASE_OUT_EXPO: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];

export const STORAGE_KEYS = {
  userState: 'lexipair_user_state_v1',
  communityPosts: 'lexipair_community_posts_v1',
  uiLang: 'lexipair_ui_lang_v1',
  dailyGoal: 'lexipair_daily_goal_v1',
  theme: 'lexipair_theme_v1',
} as const;

export interface LanguageMetadata {
  code: LangCode;
  nativeName: string;
  trName: string;
  enName: string;
  speechLocale: string;
  shortCode: string;
}

export const LANGUAGE_META: Record<LangCode, LanguageMetadata> = {
  tr: {
    code: 'tr',
    nativeName: 'Türkçe',
    trName: 'Türkçe',
    enName: 'Turkish',
    speechLocale: 'tr-TR',
    shortCode: 'TR',
  },
  en: {
    code: 'en',
    nativeName: 'English',
    trName: 'İngilizce',
    enName: 'English',
    speechLocale: 'en-US',
    shortCode: 'EN',
  },
  de: {
    code: 'de',
    nativeName: 'Deutsch',
    trName: 'Almanca',
    enName: 'German',
    speechLocale: 'de-DE',
    shortCode: 'DE',
  },
  ru: {
    code: 'ru',
    nativeName: 'Русский',
    trName: 'Rusça',
    enName: 'Russian',
    speechLocale: 'ru-RU',
    shortCode: 'RU',
  },
};

export const GOAL_LABELS: Record<LearningGoal, BilingualText> = {
  daily: { tr: 'Günlük Konuşma', en: 'Everyday Conversation' },
  career: { tr: 'İş & Kariyer', en: 'Work & Career' },
  travel: { tr: 'Seyahat', en: 'Travel' },
  academic: { tr: 'Sınav & Akademik', en: 'Exam & Academic' },
};

export const LEVEL_LABELS: Record<CefrLevel, BilingualText> = {
  A1: { tr: 'A1 · Başlangıç', en: 'A1 · Beginner' },
  A2: { tr: 'A2 · Temel', en: 'A2 · Elementary' },
  B1: { tr: 'B1 · Orta', en: 'B1 · Intermediate' },
};

export function getLangDisplayName(code: LangCode, uiLang: UiLang): string {
  return uiLang === 'tr' ? LANGUAGE_META[code].trName : LANGUAGE_META[code].enName;
}
