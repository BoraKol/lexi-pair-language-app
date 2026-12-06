import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuizQuestion, UiLang } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';

interface QuizQuestionRendererProps {
  question: QuizQuestion;
  uiLang: UiLang;
  selectedOption: string;
  blankInput: string;
  selectedTiles: number[];
  checked: boolean;
  isCorrect: boolean;
  compact?: boolean;
  tileTestIdPrefix?: string;
  onSelectOption: (option: string) => void;
  onBlankChange: (value: string) => void;
  onAppendTile: (tileIndex: number) => void;
  onRemoveTileAt: (position: number) => void;
  onClearTiles: () => void;
  onSubmitBlankEnter: () => void;
}

export function QuizQuestionRenderer({
  question,
  uiLang,
  selectedOption,
  blankInput,
  selectedTiles,
  checked,
  isCorrect,
  compact = false,
  tileTestIdPrefix,
  onSelectOption,
  onBlankChange,
  onAppendTile,
  onRemoveTileAt,
  onClearTiles,
  onSubmitBlankEnter,
}: QuizQuestionRendererProps) {
  const copy = UI_COPY[uiLang].learn;

  return (
    <>
      <h3
        className={
          compact
            ? 'mt-4 font-serif text-lg font-semibold text-[#111827]'
            : 'mt-5 font-serif text-xl font-semibold text-[#111827]'
        }
      >
        {question.prompt[uiLang]}
      </h3>

      {question.contextSentence && (
        <div className={compact ? 'mt-3 rounded-xl bg-[#FAF9F6] p-3.5' : 'mt-3 rounded-xl bg-[#FAF9F6] p-4'}>
          <p className={compact ? 'text-sm font-semibold text-[#111827]' : 'text-base font-semibold text-[#111827]'}>
            {question.contextSentence}
          </p>
          {question.transliteration && (
            <p className="mt-1 font-mono text-xs text-[#0F766E]">{question.transliteration}</p>
          )}
        </div>
      )}

      {/* Multiple Choice */}
      {question.type === 'multiple-choice' && question.options && (
        <div
          className={compact ? 'mt-4 space-y-2' : 'mt-5 space-y-2.5'}
          role="radiogroup"
          aria-label={question.prompt[uiLang]}
        >
          {question.options.map((opt, optIdx) => {
            const selected = selectedOption === opt;
            const isRightOpt = checked && opt === question.correctAnswer;
            const isWrongSelected = checked && selected && !isCorrect;
            const letter = String.fromCharCode(65 + optIdx);
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={checked}
                onClick={() => onSelectOption(opt)}
                className={`flex w-full min-h-[46px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all cursor-pointer ${
                  isRightOpt
                    ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                    : isWrongSelected
                      ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                      : selected
                        ? 'border-[#0F766E] bg-[#0F766E]/5 text-[#0F766E] shadow-xs'
                        : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#111827] hover:border-[#0F766E]/50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                      isRightOpt
                        ? 'border-[#047857]/40 bg-white text-[#047857]'
                        : isWrongSelected
                          ? 'border-[#B91C1C]/40 bg-white text-[#B91C1C]'
                          : selected
                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                            : 'border-[#E7E5E0] bg-white text-[#6B7280]'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="break-words">{opt}</span>
                </span>
                {isRightOpt && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />}
                {isWrongSelected && <XCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Fill in the Blank */}
      {question.type === 'fill-blank' && (
        <div className={compact ? 'mt-4' : 'mt-5'}>
          <label className="block">
            <span className="sr-only">{copy.fillPlaceholder}</span>
            <input
              type="text"
              disabled={checked}
              value={blankInput}
              onChange={(e) => onBlankChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onSubmitBlankEnter();
                }
              }}
              placeholder={copy.fillPlaceholder}
              className={`w-full rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-4 ${
                compact ? 'py-2.5 text-sm' : 'py-3 text-base'
              } font-medium text-[#111827]`}
            />
          </label>
        </div>
      )}

      {/* Sentence Builder */}
      {question.type === 'sentence-builder' && question.tiles && (
        <div className={compact ? 'mt-4 space-y-3' : 'mt-5 space-y-4'}>
          <div className="min-h-[54px] rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-3 flex flex-wrap items-center gap-2">
            {selectedTiles.length === 0 ? (
              <span className="text-xs text-[#9CA3AF]">
                {uiLang === 'tr'
                  ? 'Aşağıdaki kelimelere sırayla tıkla...'
                  : 'Tap words below in order...'}
              </span>
            ) : (
              selectedTiles.map((tileIdx, pos) => (
                <button
                  key={`${tileIdx}-${pos}`}
                  type="button"
                  disabled={checked}
                  onClick={() => onRemoveTileAt(pos)}
                  title={uiLang === 'tr' ? 'Kaldırmak için tıkla' : 'Tap to remove'}
                  className={`inline-flex items-center gap-1.5 rounded-lg border border-[#0F766E] bg-white ${
                    compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
                  } font-semibold text-[#0F766E] shadow-2xs hover:bg-[#FEF2F2] hover:border-[#B91C1C]/40 hover:text-[#B91C1C] transition-colors cursor-pointer`}
                >
                  <span>{question.tiles?.[tileIdx]}</span>
                  {!checked && (
                    <span aria-hidden="true" className="text-[11px] opacity-60">
                      ×
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {question.tiles.map((word, idx) => {
              const used = selectedTiles.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={tileTestIdPrefix ? `${tileTestIdPrefix}-${idx}` : undefined}
                  disabled={checked || used}
                  onClick={() => onAppendTile(idx)}
                  className={`rounded-lg border ${
                    compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-sm'
                  } font-medium transition-colors cursor-pointer ${
                    used
                      ? 'border-[#E7E5E0] bg-[#FAF9F6] text-[#9CA3AF] opacity-40'
                      : 'border-[#E7E5E0] bg-white text-[#111827] hover:border-[#0F766E]'
                  }`}
                >
                  {word}
                </button>
              );
            })}
            {selectedTiles.length > 0 && !checked && (
              <button
                type="button"
                onClick={onClearTiles}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
              >
                {copy.clearSentence}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Instant Grading Feedback */}
      {checked && (
        <div
          className={`${compact ? 'mt-4 p-3.5' : 'mt-5 p-4'} rounded-xl border text-sm ${
            isCorrect
              ? 'border-[#047857]/30 bg-[#ECFDF5] text-[#047857]'
              : 'border-[#B91C1C]/30 bg-[#FEF2F2] text-[#B91C1C]'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {isCorrect ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isCorrect
                ? uiLang === 'tr'
                  ? 'Doğru!'
                  : 'Correct!'
                : uiLang === 'tr'
                  ? `Doğru cevap: ${question.correctAnswer}`
                  : `Correct answer: ${question.correctAnswer}`}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#111827]">
            {question.explanation[uiLang]}
          </p>
        </div>
      )}
    </>
  );
}
