import type { LangCode } from '../../domain/types/language';
import { LANGUAGE_META } from '../../domain/constants/language';
import type { SpeechSynthesizer } from '../../domain/ports/SpeechSynthesizer';

export class WebSpeechAdapter implements SpeechSynthesizer {
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  speak(text: string, lang: LangCode): boolean {
    const trimmed = text.trim();
    if (!this.isSupported() || !trimmed) {
      return false;
    }

    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(trimmed);
      const locale = LANGUAGE_META[lang].speechLocale;
      utterance.lang = locale;
      utterance.rate = 0.92;

      const voices = synth.getVoices();
      const prefix = locale.split('-')[0].toLowerCase();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix));

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      synth.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  cancel(): void {
    try {
      if (this.isSupported()) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore synthesis cancellation errors
    }
  }
}
