import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Copy,
  Eye,
  EyeOff,
  MessageSquareText,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { useQuizSession } from '../../../application/hooks/useQuizSession';
import { EASE_OUT_EXPO } from '../../../domain/constants/language';
import type { SavedNote, UiLang, Unit, VocabItem } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';
import { QuizQuestionRenderer } from '../common/QuizQuestionRenderer';
import { QuizResultsCard } from './QuizResultsCard';

interface UnitPlayerProps {
  unit: Unit;
  uiLang: UiLang;
  savedNotes: SavedNote[];
  onBack: () => void;
  onSaveVocab: (item: VocabItem, unitId: string) => void;
  onSaveQuizMistake: (front: string, back: string, note: string, unitId: string) => void;
  onCompleteQuiz: (unitId: string, score: number, total: number) => void;
  onPublishWriting: (unit: Unit, body: string) => Promise<void>;
  onOpenPracticeRoom: (unit: Unit) => void;
}

type StepIndex = 0 | 1 | 2 | 3;

export function UnitPlayer({
  unit,
  uiLang,
  savedNotes,
  onBack,
  onSaveVocab,
  onSaveQuizMistake,
  onCompleteQuiz,
  onPublishWriting,
  onOpenPracticeRoom,
}: UnitPlayerProps) {
  const copy = UI_COPY[uiLang].learn;
  const [step, setStep] = useState<StepIndex>(0);
  const [showTranslations, setShowTranslations] = useState(true);
  const [writingBody, setWritingBody] = useState('');
  const [writingError, setWritingError] = useState('');
  const [submittingWriting, setSubmittingWriting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyPhrase = useCallback(
    async (id: string, phrase: string) => {
      try {
        await navigator.clipboard.writeText(phrase);
        setCopiedId(id);
        toast.success(uiLang === 'tr' ? 'İfade panoya kopyalandı.' : 'Phrase copied to clipboard.');
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
      } catch {
        // Clipboard unavailable in restricted contexts
      }
    },
    [uiLang]
  );

  const savedPhraseSet = useMemo(() => {
    const set = new Set<string>();
    for (const note of savedNotes) {
      if (note.lang === unit.lang) {
        set.add(note.front.toLowerCase());
      }
    }
    return set;
  }, [savedNotes, unit.lang]);

  const handleEmptyQuizSubmit = useCallback(() => {
    toast.error(
      uiLang === 'tr'
        ? 'Lütfen önce bir cevap seç veya yaz.'
        : 'Please select or enter an answer first.'
    );
  }, [uiLang]);

  const handleIncorrectQuizAnswer = useCallback(
    (question: Unit['quiz'][number]) => {
      onSaveQuizMistake(
        question.correctAnswer,
        question.prompt[uiLang],
        question.explanation[uiLang],
        unit.id
      );
    },
    [onSaveQuizMistake, uiLang, unit.id]
  );

  const handleFinishQuiz = useCallback(
    (finalScore: number, total: number) => {
      onCompleteQuiz(unit.id, finalScore, total);
    },
    [onCompleteQuiz, unit.id]
  );

  const quiz = useQuizSession({
    questions: unit.quiz,
    onEmptySubmit: handleEmptyQuizSubmit,
    onIncorrectAnswer: handleIncorrectQuizAnswer,
    onFinish: handleFinishQuiz,
  });

  const {
    checked: quizChecked,
    finished: quizFinished,
    currentQuestion,
    setSelectedOption,
    nextQuestion,
  } = quiz;

  useEffect(() => {
    if (step !== 2 || quizFinished || !currentQuestion) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      const inEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (quizChecked && event.key === 'Enter') {
        event.preventDefault();
        nextQuestion();
        return;
      }

      if (
        !quizChecked &&
        !inEditable &&
        currentQuestion.type === 'multiple-choice' &&
        currentQuestion.options
      ) {
        const idx = Number(event.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length) {
          event.preventDefault();
          setSelectedOption(currentQuestion.options[idx]);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [step, quizFinished, currentQuestion, quizChecked, nextQuestion, setSelectedOption]);

  const handleSubmitWriting = async (e: FormEvent) => {
    e.preventDefault();
    setWritingError('');
    if (writingBody.trim().length < 10) {
      setWritingError(
        uiLang === 'tr'
          ? 'Lütfen hedef dilde en az 10 karakterlik bir metin yaz.'
          : 'Please write at least 10 characters in your target language.'
      );
      return;
    }
    setSubmittingWriting(true);
    try {
      await onPublishWriting(unit, writingBody.trim());
      setWritingBody('');
    } finally {
      setSubmittingWriting(false);
    }
  };

  const steps: { idx: StepIndex; label: string }[] = [
    { idx: 0, label: copy.stepGrammar },
    { idx: 1, label: copy.stepDialogue },
    { idx: 2, label: copy.stepQuiz },
    { idx: 3, label: copy.stepPractice },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#111827] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.backToPath}</span>
        </button>

        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0F766E]">
              {uiLang === 'tr' ? `Ünite 0${unit.order}` : `Unit 0${unit.order}`} · {unit.level}
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#111827]">
              {unit.title[uiLang]}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onOpenPracticeRoom(unit)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#0F766E] bg-white px-4 py-2 text-xs font-semibold text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.goPracticeRoom}</span>
          </button>
        </div>

        <div className="space-y-2">
          <div
            role="tablist"
            aria-label={uiLang === 'tr' ? 'Ünite adımları' : 'Unit steps'}
            className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 rounded-xl border border-[#E7E5E0] bg-white p-1.5"
          >
            {steps.map((s) => {
              const active = step === s.idx;
              const visited = s.idx < step;
              return (
                <button
                  key={s.idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStep(s.idx)}
                  className={`sm:flex-1 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-xs'
                      : visited
                        ? 'bg-[#ECFDF5] text-[#047857]'
                        : 'text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#111827]'
                  }`}
                >
                  {visited && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#E7E5E0]">
            <div
              className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
              style={{ width: `${((step + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {step === 0 && (
        <div className="space-y-8">
          <article className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-7">
            <p className="text-xs font-semibold text-[#D97706]">
              {uiLang === 'tr' ? 'Gramer Kartı' : 'Grammar Brief'}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#111827]">
              {unit.grammar.title[uiLang]}
            </h2>
            <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#4B5563]">
              {unit.grammar.summary[uiLang]}
            </p>

            <div className="mt-6 space-y-6">
              {unit.grammar.points.map((pt, idx) => (
                <div key={idx} className="border-t border-[#E7E5E0] pt-5">
                  <h3 className="text-base font-semibold text-[#111827]">{pt.heading[uiLang]}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    {pt.explanation[uiLang]}
                  </p>
                  {pt.formula && (
                    <p className="mt-3 inline-block max-w-full overflow-x-auto rounded-lg bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs font-medium text-[#0F766E]">
                      {pt.formula}
                    </p>
                  )}
                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {pt.examples.map((ex, eIdx) => (
                      <div key={eIdx} className="rounded-xl bg-[#FAF9F6] p-3.5">
                        <p className="text-sm font-semibold text-[#111827]">{ex.target}</p>
                        {ex.transliteration && (
                          <p className="mt-0.5 font-mono text-xs text-[#0F766E]">
                            {ex.transliteration}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-[#4B5563]">{ex.translation[uiLang]}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#111827]">
                {uiLang === 'tr' ? 'Temel Kelime & Kalıp Kartları' : 'Core Vocabulary & Expressions'}
              </h2>
              <span className="text-xs text-[#4B5563] tabular-nums">
                {unit.vocab.length} {uiLang === 'tr' ? 'öğe' : 'items'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {unit.vocab.map((item) => {
                const saved = savedPhraseSet.has(item.phrase.toLowerCase());
                return (
                  <div
                    key={item.id}
                    className="studio-card flex flex-col justify-between rounded-2xl border border-[#E7E5E0] bg-white p-5 transition-colors hover:border-[#0F766E]/35"
                  >
                    <div>
                      <div className="min-w-0">
                        <p className="text-xs text-[#4B5563]">{item.partOfSpeech[uiLang]}</p>
                        <h3 className="mt-0.5 text-lg font-semibold text-[#111827]">
                          {item.phrase}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-[#0F766E]">
                          {item.transliteration}
                        </p>
                      </div>

                      <p className="mt-2.5 text-sm font-medium text-[#111827]">
                        {item.translation[uiLang]}
                      </p>

                      <div className="mt-3 border-t border-[#E7E5E0] pt-3">
                        <p className="text-xs font-medium text-[#111827]">{item.example}</p>
                        <p className="mt-0.5 text-xs text-[#4B5563]">
                          {item.exampleTranslation[uiLang]}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyPhrase(item.id, item.phrase)}
                        aria-label={`${uiLang === 'tr' ? 'Kopyala' : 'Copy'}: ${item.phrase}`}
                        title={uiLang === 'tr' ? 'İfadeyi kopyala' : 'Copy phrase'}
                        className="inline-flex items-center justify-center rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] p-1.5 text-[#4B5563] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSaveVocab(item, unit.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          saved
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'border border-[#E7E5E0] bg-[#FAF9F6] text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E]'
                        }`}
                      >
                        {saved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{saved ? copy.savedNote : copy.saveNote}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              <span>{copy.stepDialogue}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E5E0] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#0F766E]">
                  {uiLang === 'tr' ? 'Bağlamsal Diyalog' : 'Contextual Dialogue'}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#111827]">
                  {unit.dialogue.setting[uiLang]}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowTranslations((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#0F766E] transition-colors whitespace-nowrap cursor-pointer"
              >
                {showTranslations ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{showTranslations ? copy.hideTranslations : copy.showTranslations}</span>
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {unit.dialogue.lines.map((line, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 rounded-xl border border-[#E7E5E0] p-4 ${
                    idx % 2 === 0 ? 'bg-[#FAF9F6]' : 'bg-white'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      idx % 2 === 0
                        ? 'border-[#0F766E]/30 bg-[#ECFDF5] text-[#047857]'
                        : 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                    }`}
                  >
                    {line.speaker.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#0F766E]">
                      {line.speaker}{' '}
                      <span className="font-normal text-[#4B5563]">· {line.role[uiLang]}</span>
                    </p>
                    <p className="mt-1.5 text-base font-medium text-[#111827]">{line.text}</p>
                    {line.transliteration && (
                      <p className="mt-1 font-mono text-xs text-[#0F766E]">
                        {line.transliteration}
                      </p>
                    )}
                    {showTranslations && (
                      <p className="mt-1.5 text-xs text-[#4B5563]">{line.translation[uiLang]}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="min-h-[42px] rounded-lg border border-[#E7E5E0] bg-white px-4 py-2.5 text-xs font-semibold text-[#111827] hover:border-[#111827]/30 transition-colors cursor-pointer"
            >
              {copy.stepGrammar}
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              <span>{copy.stepQuiz}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="mx-auto max-w-2xl">
          <AnimatePresence mode="wait">
            {!quiz.finished && quiz.currentQuestion ? (
              <motion.div
                key="quiz-active"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [...EASE_OUT_EXPO] }}
                className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-7"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#4B5563] tabular-nums">
                  <span className="text-[#D97706]">
                    {quiz.currentQuestion.type === 'multiple-choice'
                      ? copy.multipleChoice
                      : quiz.currentQuestion.type === 'fill-blank'
                        ? copy.fillBlank
                        : copy.sentenceBuilder}
                  </span>
                  <span>
                    {quiz.qIndex + 1} / {unit.quiz.length}
                  </span>
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5E0]">
                  <div
                    className="h-full rounded-full bg-[#D97706] transition-all duration-200"
                    style={{
                      width: `${((quiz.qIndex + (quiz.checked ? 1 : 0)) / unit.quiz.length) * 100}%`,
                    }}
                  />
                </div>

                <QuizQuestionRenderer
                  question={quiz.currentQuestion}
                  uiLang={uiLang}
                  selectedOption={quiz.selectedOption}
                  blankInput={quiz.blankInput}
                  selectedTiles={quiz.selectedTiles}
                  checked={quiz.checked}
                  isCorrect={quiz.isCorrect}
                  onSelectOption={quiz.setSelectedOption}
                  onBlankChange={quiz.setBlankInput}
                  onAppendTile={quiz.appendTile}
                  onRemoveTileAt={quiz.removeTileAt}
                  onClearTiles={quiz.clearTiles}
                  onSubmitBlankEnter={quiz.checkAnswer}
                />

                <div className="mt-6 flex items-center justify-between gap-3">
                  <span className="hidden sm:inline text-[11px] text-[#6B7280]">
                    {quiz.checked
                      ? copy.quizRefreshEnterHint
                      : quiz.currentQuestion.type === 'multiple-choice'
                        ? uiLang === 'tr'
                          ? 'Kısayol: 1–4 ile seç'
                          : 'Shortcut: press 1–4 to pick'
                        : ''}
                  </span>
                  {!quiz.checked ? (
                    <button
                      type="button"
                      onClick={quiz.checkAnswer}
                      className="ml-auto min-h-[44px] rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                    >
                      {copy.checkAnswer}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={quiz.nextQuestion}
                      className="ml-auto inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                    >
                      <span>
                        {quiz.qIndex + 1 >= unit.quiz.length ? copy.finishQuiz : copy.nextQuestion}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              <QuizResultsCard
                key="quiz-results"
                uiLang={uiLang}
                score={quiz.score}
                total={unit.quiz.length}
                missedCount={quiz.missedCount}
                onRetry={quiz.reset}
                onContinueToPractice={() => setStep(3)}
              />
            )}
          </AnimatePresence>
        </div>
      )}

      {step === 3 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#D97706]">{copy.missionBadge}</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#111827]">
                {unit.mission.title[uiLang]}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                {unit.mission.instruction[uiLang]}
              </p>

              <ul className="mt-4 space-y-2 border-t border-[#E7E5E0] pt-4 text-sm text-[#111827]">
                {unit.mission.targetWords.map((w, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#0F766E]">0{idx + 1}.</span>
                    <span>{w.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenPracticeRoom(unit)}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              <span>{copy.goPracticeRoom}</span>
            </button>
          </div>

          <form
            onSubmit={handleSubmitWriting}
            className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6 lg:col-span-7"
            noValidate
          >
            <p className="text-xs font-semibold text-[#0F766E]">{copy.writingPromptTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#111827]">
              {unit.writingPrompt[uiLang]}
            </p>

            <label className="mt-4 block">
              <span className="sr-only">{copy.writingPromptTitle}</span>
              <textarea
                rows={4}
                value={writingBody}
                onChange={(e) => setWritingBody(e.target.value)}
                placeholder={copy.writingPlaceholder}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-3.5 text-sm text-[#111827]"
              />
            </label>

            {writingError && (
              <p role="alert" className="mt-2 text-xs text-[#B91C1C]">
                {writingError}
              </p>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={submittingWriting}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#111827] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1F2937] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.postToCommunity}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
