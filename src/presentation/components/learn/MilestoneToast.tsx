import { ArrowRight, Award, X } from 'lucide-react';
import type { MilestoneCopy } from '../../../domain/engine/milestones';

interface MilestoneToastProps {
  copy: MilestoneCopy;
  closeLabel: string;
  onViewProgress: () => void;
  onDismiss: () => void;
}

export function MilestoneToast({
  copy,
  closeLabel,
  onViewProgress,
  onDismiss,
}: MilestoneToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="milestone-toast"
      className="relative flex w-full max-w-[380px] overflow-hidden rounded-2xl border border-[#FDE68A] bg-white shadow-lg"
    >
      {/* Refined Warm Ochre editorial accent rule */}
      <div className="w-1.5 shrink-0 bg-[#D97706]" aria-hidden="true" />

      <div className="flex flex-1 items-start gap-3.5 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]">
          <Award className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-[#B45309] uppercase">
              {copy.eyebrow}
            </span>
            <span className="text-[11px] font-semibold text-[#0F766E] tabular-nums whitespace-nowrap">
              {copy.metricBadge}
            </span>
          </div>

          <p className="mt-1 font-serif text-base font-semibold leading-snug text-[#111827]">
            {copy.title}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
            {copy.description}
          </p>

          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onViewProgress();
                onDismiss();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              <span>{copy.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={closeLabel}
          className="rounded-md p-1 text-[#6B7280] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
