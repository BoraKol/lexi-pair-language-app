import type { LangCode } from '../types/language';

export interface SpeechSynthesizer {
  isSupported(): boolean;
  speak(text: string, lang: LangCode): boolean;
  cancel(): void;
}
