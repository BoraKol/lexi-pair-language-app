export type LangCode = 'tr' | 'en' | 'de' | 'ru';
export type UiLang = 'tr' | 'en';
export type CefrLevel = 'A1' | 'A2' | 'B1';
export type LearningGoal = 'daily' | 'career' | 'travel' | 'academic';
export type DailyGoalMinutes = 10 | 20 | 30;
export type AppTab = 'learn' | 'practice' | 'community' | 'notebook' | 'profile';

export interface BilingualText {
  tr: string;
  en: string;
}

export interface GrammarPoint {
  heading: BilingualText;
  explanation: BilingualText;
  formula?: string;
  examples: {
    target: string;
    transliteration?: string;
    translation: BilingualText;
  }[];
}

export interface GrammarCard {
  title: BilingualText;
  summary: BilingualText;
  points: GrammarPoint[];
}

export interface VocabItem {
  id: string;
  phrase: string;
  transliteration: string;
  translation: BilingualText;
  example: string;
  exampleTranslation: BilingualText;
  partOfSpeech: BilingualText;
  /** Keywords checked by the mission tracker when practicing in chat */
  matchTokens: string[];
}

export interface DialogueLine {
  speaker: string;
  role: BilingualText;
  text: string;
  transliteration?: string;
  translation: BilingualText;
}

export type QuizQuestionType = 'multiple-choice' | 'fill-blank' | 'sentence-builder';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  prompt: BilingualText;
  /** Optional target-language context sentence (with ___ for fill-blank) */
  contextSentence?: string;
  transliteration?: string;
  options?: string[];
  /** Word tiles for sentence-builder */
  tiles?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation: BilingualText;
}

export interface UnitMission {
  title: BilingualText;
  instruction: BilingualText;
  targetWords: {
    label: string;
    tokens: string[];
  }[];
  minMessages: number;
}

export interface Unit {
  id: string;
  lang: LangCode;
  order: number;
  level: CefrLevel;
  title: BilingualText;
  subtitle: BilingualText;
  estimatedMinutes: number;
  grammar: GrammarCard;
  vocab: VocabItem[];
  dialogue: {
    setting: BilingualText;
    lines: DialogueLine[];
  };
  quiz: QuizQuestion[];
  writingPrompt: BilingualText;
  mission: UnitMission;
}

export interface InlineCorrection {
  original: string;
  corrected: string;
  explanation: string;
  authorName: string;
  authorId?: string;
  isAi?: boolean;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  isSelf: boolean;
  isAiPartner?: boolean;
  text: string;
  transliteration?: string;
  missionProgressNote?: string;
  correction?: InlineCorrection | null;
  createdAt: string;
}

export interface PeerProfile {
  uid: string;
  displayName: string;
  city: string;
  avatarUrl?: string;
  initials: string;
  nativeLang: LangCode;
  targetLang: LangCode;
  level: CefrLevel;
  goal: LearningGoal;
  bio: BilingualText;
  activeUnitId: string;
  isAiPersona?: boolean;
  isRealUser?: boolean;
  onlineLabel?: BilingualText;
}

export interface CommunityCorrection {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorNativeLang?: LangCode;
  originalText: string;
  correctedText: string;
  explanation: string;
  grammarTip?: string;
  isAi: boolean;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorNativeLang: LangCode;
  targetLang: LangCode;
  unitId: string;
  unitTitle: string;
  promptText: string;
  body: string;
  createdAt: string;
  corrections: CommunityCorrection[];
}

export type SrsRating = 'hard' | 'good' | 'easy';

export interface SavedNote {
  id: string;
  lang: LangCode;
  unitId?: string;
  source: 'lesson' | 'chat' | 'quiz-mistake' | 'custom';
  front: string;
  transliteration?: string;
  back: string;
  note?: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: string;
  createdAt: string;
}

export interface QuizAttempt {
  unitId: string;
  lang: LangCode;
  score: number;
  total: number;
  accuracy: number;
  completedAt: string;
}

export interface StudyActivityEntry {
  /** YYYY-MM-DD local date key */
  date: string;
  minutes: number;
  unitsCompleted: number;
}

export interface UserState {
  uid: string;
  displayName: string;
  email?: string;
  isDemo: boolean;
  isAuthenticated: boolean;
  nativeLang: LangCode;
  targetLang: LangCode;
  level: CefrLevel;
  goal: LearningGoal;
  completedUnits: string[];
  quizHistory: QuizAttempt[];
  savedNotes: SavedNote[];
  correctionsGiven: number;
  correctionsReceived: number;
  studyLog?: StudyActivityEntry[];
  dailyGoalMinutes?: DailyGoalMinutes;
}

export interface GoalPatch {
  nativeLang?: LangCode;
  targetLang?: LangCode;
  level?: CefrLevel;
  goal?: LearningGoal;
}
