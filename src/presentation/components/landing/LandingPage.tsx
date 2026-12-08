import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookMarked, BookOpen, MessageSquareText } from 'lucide-react';
import { CEFR_LEVELS, EASE_OUT_EXPO, LANG_CODES, LEARNING_GOALS } from '../../../domain/constants/language';
import type { ThemeMode } from '../../../domain/engine/theme';
import type { CefrLevel, GoalPatch, LangCode, LearningGoal, UiLang } from '../../../domain/types/language';
import { HERO_STUDIO_IMAGE, LANDING_CORRECTION_SAMPLES } from '../../../infrastructure/data/demoCommunityData';
import { GOAL_LABELS, LANGUAGE_META, LEVEL_LABELS, UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';
import { BrandIcon } from '../common/BrandIcon';
import { InlineDiffView } from '../common/InlineDiffView';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { ThemeToggleButton } from '../common/ThemeToggleButton';

interface LandingPageProps {
  uiLang: UiLang;
  onToggleUiLang: (lang: UiLang) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  nativeLang: LangCode;
  targetLang: LangCode;
  level: CefrLevel;
  goal: LearningGoal;
  onUpdateSetup: (patch: GoalPatch) => void;
  onOpenAuth: () => void;
  onStartDemo: () => void;
}

export function LandingPage({
  uiLang,
  onToggleUiLang,
  theme,
  onToggleTheme,
  nativeLang,
  targetLang,
  level,
  goal,
  onUpdateSetup,
  onOpenAuth,
  onStartDemo,
}: LandingPageProps) {
  const copy = UI_COPY[uiLang];
  const [previewLang, setPreviewLang] = useState<LangCode>(targetLang);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const sample = LANDING_CORRECTION_SAMPLES[previewLang];

  const handleSelectHeroLang = (code: LangCode) => {
    setPreviewLang(code);
    onUpdateSetup({
      targetLang: code,
      nativeLang: nativeLang === code ? (code === 'tr' ? 'en' : 'tr') : nativeLang,
    });
  };

  return (
    <div className="min-h-dvh bg-[#FAF9F6] text-[#111827] overflow-x-clip">
      <header className="sticky top-0 z-30 border-b border-[#E7E5E0] bg-[#FAF9F6]/95 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 py-3.5 sm:px-8 sm:py-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-serif text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            <BrandIcon size={30} className="h-7 w-7 sm:h-[30px] sm:w-[30px]" />
            <span>LexiPair</span>
          </a>

          <nav
            aria-label={uiLang === 'tr' ? 'Ana gezinme' : 'Main navigation'}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
          >
            <a href="#preview" className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.practice}
            </a>
            <a href="#how-it-works" className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.howItWorks}
            </a>
            <a href="#quick-setup" className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0">
              {copy.nav.curriculum}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <ThemeToggleButton theme={theme} uiLang={uiLang} onToggle={onToggleTheme} />
            <LanguageSwitcher uiLang={uiLang} onChange={onToggleUiLang} />
            <button
              type="button"
              onClick={onStartDemo}
              className="rounded-lg bg-[#0F766E] px-3.5 py-2 sm:px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.nav.tryDemo}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_70%_60%_at_20%_0%,rgba(15,118,110,0.08),transparent_70%),radial-gradient(ellipse_55%_50%_at_85%_10%,rgba(217,119,6,0.06),transparent_68%)]"
        />

        <section className="relative mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-8 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:gap-12 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/20 bg-[#ECFDF5]/80 px-3 py-1 text-xs font-semibold tracking-wide text-[#0F766E]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                  <span>{copy.landing.kicker}</span>
                </p>

                <h1 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] tracking-tight text-[#111827]">
                  {copy.landing.headline}
                </h1>

                <p className="mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-[#4B5563]">
                  {copy.landing.subhead}
                </p>

                <div className="mt-7">
                  <p className="text-xs font-medium text-[#4B5563]">
                    {uiLang === 'tr'
                      ? 'Desteklenen 4 dil · Öğrenmek istediğin dili seç:'
                      : '4 supported languages · Choose your focus language:'}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {LANG_CODES.map((code) => {
                      const active = previewLang === code;
                      const meta = LANGUAGE_META[code];
                      return (
                        <button
                          key={code}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectHeroLang(code)}
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'border-[#0F766E] bg-[#0F766E] text-white shadow-xs'
                              : 'border-[#E7E5E0] bg-white text-[#111827] hover:border-[#0F766E]/50'
                          }`}
                        >
                          <span
                            className={`font-mono text-[10px] font-bold tracking-wider ${
                              active ? 'text-white/80' : 'text-[#0F766E]'
                            }`}
                          >
                            {meta.shortCode}
                          </span>
                          <span>{meta.nativeName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{copy.landing.ctaAuth}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={onStartDemo}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#E7E5E0] bg-white px-5 py-3 text-sm font-semibold text-[#111827] hover:border-[#111827]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{copy.landing.ctaDemo}</span>
                  </button>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E7E5E0] pt-5 text-xs text-[#4B5563] tabular-nums">
                <span>12 {uiLang === 'tr' ? 'kürasyonlu ünite' : 'curated units'}</span>
                <span aria-hidden="true">·</span>
                <span>4 {uiLang === 'tr' ? 'dil (TR / EN / DE / RU)' : 'languages (TR / EN / DE / RU)'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {uiLang === 'tr'
                    ? 'Okunuş rehberi & satır içi düzeltme'
                    : 'Pronunciation guides & inline corrections'}
                </span>
              </div>
            </div>

            <div id="preview" className="flex flex-col gap-5 lg:col-span-6">
              <div className="studio-card overflow-hidden rounded-2xl border border-[#E7E5E0] bg-white">
                {!heroImgFailed ? (
                  <img
                    src={HERO_STUDIO_IMAGE}
                    alt={
                      uiLang === 'tr'
                        ? 'Sıcak gün ışığında Türkçe ve Almanca çalışma defteri bulunan dil öğrenme masası'
                        : 'Sunlit study desk with open Turkish and German language notebook'
                    }
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-52 w-full object-cover sm:h-64 transition-transform duration-500 hover:scale-[1.015]"
                  />
                ) : (
                  <div className="flex h-52 w-full flex-col items-center justify-center bg-[#F3F1EC] p-6 text-center sm:h-64">
                    <BookOpen className="h-8 w-8 text-[#0F766E]" aria-hidden="true" />
                    <p className="mt-2 font-serif text-lg font-semibold text-[#111827]">
                      LexiPair Studio
                    </p>
                  </div>
                )}
              </div>

              <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={previewLang}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [...EASE_OUT_EXPO] }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-serif text-lg font-semibold text-[#111827]">
                          {copy.landing.previewTitle}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#4B5563]">
                          {sample.unitLabel[uiLang]} · {sample.partnerName} ({sample.partnerRole[uiLang]})
                        </p>
                      </div>
                      <span className="rounded-md border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
                        {LANGUAGE_META[previewLang].shortCode}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-3.5">
                      <p className="text-xs font-medium text-[#4B5563]">
                        {uiLang === 'tr' ? 'Öğrenen mesajı' : 'Learner message'}
                      </p>
                      <p className="mt-1 text-sm text-[#111827]">{sample.original}</p>
                    </div>

                    <InlineDiffView
                      original={sample.original}
                      corrected={sample.corrected}
                      explanation={sample.note[uiLang]}
                      authorName={sample.partnerName}
                      uiLang={uiLang}
                    />

                    {sample.transliteration && (
                      <p className="mt-2.5 font-mono text-xs text-[#4B5563]">
                        {uiLang === 'tr' ? 'Okunuş: ' : 'Pronunciation: '}
                        {sample.transliteration}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        <section id="quick-setup" className="border-y border-[#E7E5E0] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#111827]">
                  {copy.landing.quickSetupTitle}
                </h2>
                <p className="mt-1 text-sm text-[#4B5563]">
                  {uiLang === 'tr'
                    ? 'Müfredatını ve eşleşme lobini seçtiğin dil çiftine göre hemen yapılandır.'
                    : 'Tailor your curriculum and matching lobby to your exact language pair.'}
                </p>
              </div>

              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{copy.landing.startWithGoal}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#4B5563]">{copy.landing.nativeLabel}</span>
                <select
                  value={nativeLang}
                  onChange={(e) => onUpdateSetup({ nativeLang: e.target.value as LangCode })}
                  className="mt-1.5 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-sm font-medium text-[#111827]"
                >
                  {LANG_CODES.map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_META[code].nativeName} ({getLangDisplayName(code, uiLang)})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#4B5563]">{copy.landing.targetLabel}</span>
                <select
                  value={targetLang}
                  onChange={(e) => {
                    const next = e.target.value as LangCode;
                    setPreviewLang(next);
                    onUpdateSetup({ targetLang: next });
                  }}
                  className="mt-1.5 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-sm font-medium text-[#111827]"
                >
                  {LANG_CODES.map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_META[code].nativeName} ({getLangDisplayName(code, uiLang)})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#4B5563]">{copy.landing.levelLabel}</span>
                <select
                  value={level}
                  onChange={(e) => onUpdateSetup({ level: e.target.value as CefrLevel })}
                  className="mt-1.5 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-sm font-medium text-[#111827]"
                >
                  {CEFR_LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {LEVEL_LABELS[lv][uiLang]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#4B5563]">{copy.landing.goalLabel}</span>
                <select
                  value={goal}
                  onChange={(e) => onUpdateSetup({ goal: e.target.value as LearningGoal })}
                  className="mt-1.5 w-full rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-sm font-medium text-[#111827]"
                >
                  {LEARNING_GOALS.map((g) => (
                    <option key={g} value={g}>
                      {GOAL_LABELS[g][uiLang]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-16">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
            {copy.landing.howTitle}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/35">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] text-[#0F766E]">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#111827]">{copy.landing.step1Title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{copy.landing.step1Desc}</p>
            </div>
            <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/35">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] text-[#0F766E]">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#111827]">{copy.landing.step2Title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{copy.landing.step2Desc}</p>
            </div>
            <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/35">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] text-[#0F766E]">
                <BookMarked className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#111827]">{copy.landing.step3Title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{copy.landing.step3Desc}</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7E5E0] bg-[#FAF9F6] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[#4B5563] sm:px-8">
          <span className="inline-flex items-center gap-2 font-serif text-sm font-semibold text-[#111827]">
            <BrandIcon size={20} className="h-5 w-5" />
            <span>LexiPair</span>
          </span>
          <span>
            {uiLang === 'tr'
              ? 'Türkçe · English · Deutsch · Русский · Yapılandırılmış Dil Öğrenme Stüdyosu'
              : 'Türkçe · English · Deutsch · Русский · Structured Language Studio'}
          </span>
        </div>
      </footer>
    </div>
  );
}
