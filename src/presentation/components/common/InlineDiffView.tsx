import { memo, useMemo } from 'react';
import { BookmarkPlus, CheckCircle2 } from 'lucide-react';
import { computeWordDiff } from '../../../domain/engine/diffEngine';
import type { UiLang } from '../../../domain/types/language';

interface InlineDiffViewProps {
  original: string;
  corrected: string;
  explanation?: string;
  grammarTip?: string;
  authorName?: string;
  isAi?: boolean;
  uiLang: UiLang;
  onSaveCorrection?: () => void;
}

export const InlineDiffView = memo(function InlineDiffView({
  original,
  corrected,
  explanation,
  grammarTip,
  authorName,
  isAi,
  uiLang,
  onSaveCorrection,
}: InlineDiffViewProps) {
  const segments = useMemo(() => computeWordDiff(original, corrected), [original, corrected]);
  const unchanged = original.trim() === corrected.trim();

  return (
    <div className="mt-2.5 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-3.5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
        <div className="flex flex-wrap items-center gap-1.5 font-medium text-[#047857]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {unchanged
              ? uiLang === 'tr'
                ? 'Doğal ve doğru ifade'
                : 'Natural and accurate'
              : uiLang === 'tr'
                ? 'Önerilen düzeltme'
                : 'Suggested correction'}
          </span>
          {authorName && (
            <>
              <span aria-hidden="true" className="text-[#9CA3AF]">
                ·
              </span>
              <span className="text-[#4B5563]">
                {authorName}
                {isAi ? (uiLang === 'tr' ? ' (Hızlı Geri Bildirim)' : ' (Quick Feedback)') : ''}
              </span>
            </>
          )}
        </div>

        {onSaveCorrection && (
          <button
            type="button"
            onClick={onSaveCorrection}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uiLang === 'tr' ? 'Notlara Kaydet' : 'Save to Notes'}</span>
          </button>
        )}
      </div>

      <p
        className="mt-2 break-words leading-relaxed text-[#111827]"
        aria-label={uiLang === 'tr' ? 'Satır içi düzeltme' : 'Inline correction'}
      >
        {segments.map((seg, idx) => {
          if (seg.op === 'delete') {
            return (
              <del
                key={idx}
                className="mx-0.5 rounded bg-[#FEF2F2] px-1 py-0.5 text-[#B91C1C] line-through decoration-[#B91C1C]/70"
              >
                {seg.text}
              </del>
            );
          }
          if (seg.op === 'insert') {
            return (
              <ins
                key={idx}
                className="mx-0.5 rounded bg-[#ECFDF5] px-1 py-0.5 font-medium text-[#047857] no-underline"
              >
                {seg.text}
              </ins>
            );
          }
          return <span key={idx}>{seg.text}</span>;
        })}
      </p>

      {explanation && (
        <p className="mt-2 border-t border-[#E7E5E0] pt-2 text-xs leading-relaxed text-[#4B5563]">
          {explanation}
        </p>
      )}

      {grammarTip && (
        <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#0F766E]">
          {uiLang === 'tr' ? 'Kural notu: ' : 'Grammar tip: '}
          {grammarTip}
        </p>
      )}
    </div>
  );
});
