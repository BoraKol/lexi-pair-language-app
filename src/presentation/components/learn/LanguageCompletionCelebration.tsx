import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Award, X } from 'lucide-react';
import type { LangCode, UiLang } from '../../../domain/types/language';
import { UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';
import { buildSubtleConfettiPieces } from '../../../domain/engine/celebration';

export interface LanguageCelebrationState {
  lang: LangCode;
  completedCount: number;
  totalCount: number;
  key: number;
}

interface LanguageCompletionCelebrationProps {
  celebration: LanguageCelebrationState | null;
  uiLang: UiLang;
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 5200;

export function LanguageCompletionCelebration({
  celebration,
  uiLang,
  onDismiss,
}: LanguageCompletionCelebrationProps) {
  const reducedMotion = useReducedMotion();
  const copy = UI_COPY[uiLang].learn;
  const pieces = useMemo(() => buildSubtleConfettiPieces(24), []);

  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [celebration, onDismiss]);

  const langName = celebration ? getLangDisplayName(celebration.lang, uiLang) : '';
  const headline = celebration
    ? uiLang === 'tr'
      ? `Tüm ${langName} üniteleri tamamlandı`
      : `All ${langName} units completed`
    : '';
  const percentText = uiLang === 'tr' ? '%100' : '100%';

  return (
    <AnimatePresence>
      {celebration && (
        <div key={celebration.key} className="pointer-events-none fixed inset-0 z-50">
          {/* Subtle studio-palette confetti ribbons & dots (skipped when reduced motion is preferred) */}
          {!reducedMotion && (
            <div
              data-testid="confetti-layer"
              aria-hidden="true"
              className="pointer-events-none fixed inset-x-0 top-0 h-80 overflow-hidden"
            >
              {pieces.map((piece) => (
                <motion.span
                  key={piece.id}
                  initial={{
                    opacity: 0,
                    x: 0,
                    y: -12,
                    rotate: piece.initialRotate,
                  }}
                  animate={{
                    opacity: [0, 0.88, 0.72, 0],
                    x: [0, piece.driftX * 0.65, piece.driftX],
                    y: [-12, piece.fallY * 0.58, piece.fallY],
                    rotate: piece.endRotate,
                  }}
                  transition={{
                    duration: piece.durationSec,
                    delay: piece.delaySec,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    left: `${piece.leftPct}%`,
                    width: `${piece.widthPx}px`,
                    height: `${piece.heightPx}px`,
                    borderRadius: piece.borderRadius,
                    backgroundColor: piece.color,
                  }}
                  className="absolute top-0 block will-change-transform"
                />
              ))}
            </div>
          )}

          {/* Quiet accomplishment banner with smooth 100% progress bar fill */}
          <div className="pointer-events-none fixed inset-x-0 top-20 flex justify-center px-4">
            <motion.div
              data-testid="language-completion-celebration"
              role="status"
              aria-live="polite"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.97 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto relative w-full max-w-md overflow-hidden rounded-2xl border border-[#E7E5E0] bg-white p-5 shadow-lg"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#047857]/25 bg-[#ECFDF5] text-[#047857]">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#047857]">
                    {copy.languageCompleteEyebrow}
                  </p>
                  <h3 className="mt-0.5 font-serif text-lg font-semibold leading-snug text-[#111827]">
                    {headline}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    {copy.languageCompleteSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="dismiss-language-celebration"
                  onClick={onDismiss}
                  aria-label={copy.languageCompleteDismiss}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Animated 0% -> 100% progress bar fill */}
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-medium text-[#4B5563]">
                    {copy.languageCompleteProgressLabel} · {langName}
                  </span>
                  <span className="font-semibold text-[#047857]">
                    {celebration.completedCount} / {celebration.totalCount} · {percentText}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${langName} — ${copy.languageCompleteProgressLabel}`}
                  aria-valuenow={100}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="relative h-2 w-full overflow-hidden rounded-full bg-[#E7E5E0]"
                >
                  <motion.div
                    data-testid="celebration-progress-fill"
                    initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.95,
                      delay: reducedMotion ? 0 : 0.12,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full w-full origin-left rounded-full bg-[#047857] will-change-transform"
                  />

                  {!reducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ x: '-100%', opacity: 0 }}
                      animate={{ x: '260%', opacity: [0, 0.55, 0] }}
                      transition={{
                        duration: 0.9,
                        delay: 0.92,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent will-change-transform"
                    />
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
