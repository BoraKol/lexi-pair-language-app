import { useCallback, useEffect, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Award, RefreshCw, X } from 'lucide-react';
import { toast } from 'sonner';
import { useEscapeKey } from '../../../application/hooks/useEscapeKey';
import { useQuizSession } from '../../../application/hooks/useQuizSession';
import { EASE_OUT_EXPO } from '../../../domain/constants/language';
import {
  RAPID_FIRE_QUESTION_COUNT,
  pickRapidFireQuestions,
} from '../../../domain/engine/quizRefresh';
import type { UiLang, Unit } from '../../../domain/types/language';
import { UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';
import { ProgressRing } from '../common/ProgressRing';
import { QuizQuestionRenderer } from '../common/QuizQuestionRenderer';

interface RapidFireQuizModalProps {
  unit: Unit | null;
  uiLang: UiLang;
  onClose: () => void;
  onSaveMistake: (
    front: string,
    back: string,
    note: string,
    unitId: string,
    lang: Unit['lang']
  ) => void;
  onCompleteRecap: (unitId: string, score: number, total: number) => void;
}

export function RapidFireQuizModal({
  unit,
  uiLang,
  onClose,
  onSaveMistake,
  onCompleteRecap,
}: RapidFireQuizModalProps) {
  const copy = UI_COPY[uiLang].learn;
  const reducedMotion = useReducedMotion();

  const questions = useMemo(
    () => (unit ? pickRapidFireQuestions(unit, RAPID_FIRE_QUESTION_COUNT) : []),
    [unit]
  );

  const handleEmptySubmit = useCallback(() => {
    toast.error(
      uiLang === 'tr'
        ? 'Lütfen önce bir cevap seç veya yaz.'
        : 'Please select or enter an answer first.'
    );
  }, [uiLang]);

  const handleIncorrectAnswer = useCallback(
    (question: Unit['quiz'][number]) => {
      if (!unit) return;
      onSaveMistake(
        question.correctAnswer,
        question.prompt[uiLang],
        question.explanation[uiLang],
        unit.id,
        unit.lang
      );
    },
    [onSaveMistake, uiLang, unit]
  );

  const handleFinish = useCallback(
    (finalScore: number, total: number) => {
      if (!unit) return;
      onCompleteRecap(unit.id, finalScore, total);
    },
    [onCompleteRecap, unit]
  );

  const quiz = useQuizSession({
    questions,
    onEmptySubmit: handleEmptySubmit,
    onIncorrectAnswer: handleIncorrectAnswer,
    onFinish: handleFinish,
  });

  const { reset: resetQuiz, nextQuestion: advanceQuestion, checked, finished } = quiz;

  useEffect(() => {
    if (unit) {
      resetQuiz();
    }
  }, [unit, resetQuiz]);

  useEscapeKey(Boolean(unit), onClose);

  useEffect(() => {
    if (!unit || !checked || finished) return;
    const handleEnter = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        advanceQuestion();
      }
    };
    document.addEventListener('keydown', handleEnter);
    return () => document.removeEventListener('keydown', handleEnter);
  }, [unit, checked, finished, advanceQuestion]);

  const accuracy =
    questions.length > 0 ? Math.round((quiz.score / questions.length) * 100) : 0;

  return (
    <AnimatePresence>
      {unit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rapid-fire-modal-title"
          data-testid="rapid-fire-modal"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111827]/45"
            aria-hidden="true"
          />

          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [...EASE_OUT_EXPO] }}
            className="relative z-10 w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E7E5E0] pb-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#B45309] tabular-nums">
                    {copy.quizRefreshModalTitle} · {getLangDisplayName(unit.lang, uiLang)} ·{' '}
                    {uiLang === 'tr' ? `Ünite 0${unit.order}` : `Unit 0${unit.order}`}
                  </p>
                  <h2
                    id="rapid-fire-modal-title"
                    className="mt-0.5 font-serif text-lg sm:text-xl font-semibold text-[#111827]"
                  >
                    {unit.title[uiLang]}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={UI_COPY[uiLang].practice.cancel}
                className="rounded-lg p-1.5 text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {!quiz.finished && quiz.currentQuestion ? (
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#4B5563] tabular-nums">
                  <span className="text-[#D97706]">
                    {quiz.currentQuestion.type === 'multiple-choice'
                      ? copy.multipleChoice
                      : quiz.currentQuestion.type === 'fill-blank'
                        ? copy.fillBlank
                        : copy.sentenceBuilder}
                  </span>
                  <span>
                    {quiz.qIndex + 1} / {questions.length}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={copy.quizRefreshModalTitle}
                  aria-valuenow={Math.round(
                    ((quiz.qIndex + (quiz.checked ? 1 : 0)) / questions.length) * 100
                  )}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5E0]"
                >
                  <motion.div
                    initial={false}
                    animate={{
                      scaleX: (quiz.qIndex + (quiz.checked ? 1 : 0)) / questions.length,
                    }}
                    transition={{
                      duration: reducedMotion ? 0.01 : 0.28,
                      ease: [...EASE_OUT_EXPO],
                    }}
                    className="h-full w-full origin-left rounded-full bg-[#0F766E] will-change-transform"
                  />
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={quiz.currentQuestion.id}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.18, ease: [...EASE_OUT_EXPO] }}
                  >
                    <QuizQuestionRenderer
                      question={quiz.currentQuestion}
                      uiLang={uiLang}
                      selectedOption={quiz.selectedOption}
                      blankInput={quiz.blankInput}
                      selectedTiles={quiz.selectedTiles}
                      checked={quiz.checked}
                      isCorrect={quiz.isCorrect}
                      compact
                      tileTestIdPrefix="rapid-tile"
                      onSelectOption={quiz.setSelectedOption}
                      onBlankChange={quiz.setBlankInput}
                      onAppendTile={quiz.appendTile}
                      onRemoveTileAt={quiz.removeTileAt}
                      onClearTiles={quiz.clearTiles}
                      onSubmitBlankEnter={quiz.checkAnswer}
                    />

                    <div className="mt-5 flex items-center justify-between gap-3">
                      {quiz.checked ? (
                        <span className="text-[11px] text-[#6B7280]">
                          {copy.quizRefreshEnterHint}
                        </span>
                      ) : (
                        <span />
                      )}
                      {!quiz.checked ? (
                        <button
                          type="button"
                          data-testid="rapid-check-btn"
                          onClick={quiz.checkAnswer}
                          className="min-h-[40px] rounded-lg bg-[#0F766E] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                        >
                          {copy.checkAnswer}
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-testid="rapid-next-btn"
                          onClick={quiz.nextQuestion}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                        >
                          <span>
                            {quiz.qIndex + 1 >= questions.length
                              ? copy.finishQuiz
                              : copy.nextQuestion}
                          </span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            ) : (
              <motion.div
                data-testid="rapid-fire-complete"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.3, ease: [...EASE_OUT_EXPO] }}
                className="mt-6 flex flex-col items-center text-center"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#047857]/20 bg-[#ECFDF5] text-[#047857]">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>

                <h3 className="mt-3 font-serif text-2xl font-semibold text-[#111827]">
                  {copy.quizRefreshCompleteTitle}
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#4B5563]">
                  {copy.quizRefreshCompleteSubtitle}
                </p>

                <div className="mt-5">
                  <ProgressRing
                    percentage={accuracy}
                    size={96}
                    strokeWidth={7}
                    color={accuracy >= 67 ? 'var(--tint-success-text)' : 'var(--accent-ochre)'}
                    label={uiLang === 'tr' ? `%${accuracy}` : `${accuracy}%`}
                    sublabel={`${quiz.score} / ${questions.length}`}
                  />
                </div>

                <p className="mt-3 text-xs font-semibold text-[#4B5563] tabular-nums">
                  {quiz.score} / {questions.length} {copy.correctAnswersLabel}
                </p>

                <button
                  type="button"
                  data-testid="rapid-fire-done-btn"
                  onClick={onClose}
                  className="mt-6 min-h-[42px] rounded-lg bg-[#0F766E] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                >
                  {copy.quizRefreshDoneBtn}
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
