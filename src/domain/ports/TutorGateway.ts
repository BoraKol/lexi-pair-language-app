import type { CefrLevel, LangCode, UiLang } from '../types/language';

export interface TutorPartnerReplyRequest {
  targetLang: LangCode;
  uiLang: UiLang;
  level: CefrLevel;
  personaName: string;
  personaCity: string;
  unitTitle: string;
  missionPrompt: string;
  targetVocab: string[];
  history: { sender: string; text: string }[];
  userMessage: string;
}

export interface TutorPartnerReplyResponse {
  replyText: string;
  transliterationOrHint: string;
  detectedCorrection: {
    original: string;
    corrected: string;
    explanation: string;
  } | null;
  missionProgressNote: string;
}

export interface TutorWritingFeedbackRequest {
  targetLang: LangCode;
  uiLang: UiLang;
  level: CefrLevel;
  promptText: string;
  submission: string;
}

export interface TutorWritingFeedbackResponse {
  originalText: string;
  correctedText: string;
  explanation: string;
  grammarTip: string;
  isNatural: boolean;
}

export interface TutorGateway {
  requestPartnerReply(
    payload: TutorPartnerReplyRequest,
    signal?: AbortSignal
  ): Promise<TutorPartnerReplyResponse>;
  requestWritingFeedback(
    payload: TutorWritingFeedbackRequest,
    signal?: AbortSignal
  ): Promise<TutorWritingFeedbackResponse>;
}
