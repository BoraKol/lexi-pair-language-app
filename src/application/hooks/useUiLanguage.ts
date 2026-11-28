import { useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../../domain/constants/language';
import type { UiLang } from '../../domain/types/language';
import { appServices } from '../services/appContainer';

export function useUiLanguage(): {
  uiLang: UiLang;
  setUiLang: (lang: UiLang) => void;
} {
  const [uiLang, setUiLang] = useState<UiLang>(() => {
    const saved = appServices.kv.getItem(STORAGE_KEYS.uiLang);
    return saved === 'en' ? 'en' : 'tr';
  });

  useEffect(() => {
    appServices.kv.setItem(STORAGE_KEYS.uiLang, uiLang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = uiLang;
    }
  }, [uiLang]);

  return { uiLang, setUiLang };
}
