import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Briefcase,
  Check,
  GraduationCap,
  MessageCircle,
  Plane,
} from 'lucide-react';
import type { LangCode, LearningGoal, QuizAttempt, UiLang, Unit } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';
import { buildGoalRoadmap } from '../../../domain/engine/roadmap';

interface GoalRoadmapProps {
  targetLang: LangCode;
  goal: LearningGoal;
  units: Unit[];
  completedUnits: string[];
  quizHistory: QuizAttempt[];
  uiLang: UiLang;
  onSelectUnit: (unit: Unit) => void;
}

const GOAL_ICON_MAP: Record<LearningGoal, typeof Plane> = {
  travel: Plane,
  career: Briefcase,
  daily: MessageCircle,
  academic: GraduationCap,
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function GoalRoadmap({
  targetLang,
  goal,
  units,
  completedUnits,
  quizHistory,
  uiLang,
  onSelectUnit,
}: GoalRoadmapProps) {
  const copy = UI_COPY[uiLang].learn;
  const reducedMotion = useReducedMotion();
  const GoalIcon = GOAL_ICON_MAP[goal] ?? MessageCircle;

  const roadmap = useMemo(
    () =>
      buildGoalRoadmap({
        targetLang,
        goal,
        units,
        completedUnits,
        quizHistory,
        uiLang,
      }),
    [targetLang, goal, units, completedUnits, quizHistory, uiLang]
  );

  const destination = roadmap.destinationNode;
  const pctLabel = uiLang === 'tr' ? `%${roadmap.progressPct}` : `${roadmap.progressPct}%`;

  return (
    <section
      data-testid="goal-roadmap"
      aria-labelledby="goal-roadmap-heading"
      className="studio-card rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6"
    >
      {/* Header Row */}
      <div className="flex flex-col gap-3 border-b border-[#E7E5E0] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] text-[#0F766E]">
            <GoalIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#0F766E]">
              {copy.roadmapKicker} · {roadmap.goalTitle}
            </p>
            <h2
              id="goal-roadmap-heading"
              className="mt-0.5 font-serif text-xl font-semibold text-[#111827]"
            >
              {roadmap.roadmapHeadline}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#4B5563] tabular-nums whitespace-nowrap">
          <span className="font-semibold text-[#111827]">
            {roadmap.completedCount} / {roadmap.totalUnits}{' '}
            {uiLang === 'tr' ? 'ünite' : 'units'}
          </span>
          <span aria-hidden="true" className="text-[#9CA3AF]">
            ·
          </span>
          <span
            className={`font-semibold ${
              destination.status === 'completed' ? 'text-[#047857]' : 'text-[#0F766E]'
            }`}
          >
            {pctLabel}
          </span>
        </div>
      </div>

      {/* Desktop Horizontal Connected Milestone Path */}
      <div className="relative mt-6 hidden md:block">
        {/* Continuous connecting track centered through the 40px milestone nodes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[19px] h-[3px] rounded-full bg-[#E7E5E0] overflow-hidden"
        >
          <motion.div
            initial={
              reducedMotion
                ? { scaleX: roadmap.trackProgressRatio }
                : { scaleX: 0 }
            }
            animate={{ scaleX: roadmap.trackProgressRatio }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.65,
              ease: EASE_OUT_EXPO,
            }}
            className="h-full w-full origin-left rounded-full bg-[#0F766E]"
          />
        </div>

        <ol className="relative grid grid-cols-4 gap-4">
          {roadmap.unitNodes.map((node) => {
            const isCompleted = node.status === 'completed';
            const isCurrent = node.status === 'current';
            return (
              <li key={node.unit.id} className="flex flex-col items-center text-center">
                <button
                  type="button"
                  data-testid={`roadmap-node-0${node.unit.order}`}
                  onClick={() => onSelectUnit(node.unit)}
                  className="group flex flex-col items-center focus-visible:outline-none cursor-pointer"
                >
                  <span
                    className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 font-sans text-xs font-bold tabular-nums transition-transform duration-200 group-hover:scale-105 ${
                      isCompleted
                        ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                        : isCurrent
                          ? 'border-[#0F766E] bg-[#0F766E] text-white shadow-sm'
                          : 'border-[#E7E5E0] bg-white text-[#4B5563] group-hover:border-[#0F766E]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      `0${node.unit.order}`
                    )}
                  </span>

                  <span className="mt-3 text-[11px] font-semibold text-[#4B5563] tabular-nums">
                    {uiLang === 'tr' ? `Ünite 0${node.unit.order}` : `Unit 0${node.unit.order}`} ·{' '}
                    {node.unit.level}
                  </span>

                  <span className="mt-0.5 text-sm font-semibold text-[#111827] group-hover:text-[#0F766E] transition-colors">
                    {node.milestoneTitle}
                  </span>

                  <span className="mt-1 line-clamp-2 max-w-[185px] text-xs leading-relaxed text-[#4B5563]">
                    {node.milestoneSummary}
                  </span>

                  <span
                    className={`mt-2 text-[11px] font-semibold tabular-nums ${
                      isCompleted
                        ? 'text-[#047857]'
                        : isCurrent
                          ? 'text-[#0F766E]'
                          : 'text-[#6B7280]'
                    }`}
                  >
                    {isCompleted
                      ? node.bestAccuracy !== null
                        ? `${copy.completedLabel} · ${
                            uiLang === 'tr' ? `%${node.bestAccuracy}` : `${node.bestAccuracy}%`
                          }`
                        : copy.completedLabel
                      : isCurrent
                        ? copy.roadmapNextStep
                        : copy.roadmapUpcoming}
                  </span>
                </button>
              </li>
            );
          })}

          {/* Terminal Goal Destination Milestone */}
          <li
            data-testid="roadmap-destination-node"
            className="flex flex-col items-center text-center"
          >
            <div
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                destination.status === 'completed'
                  ? 'border-[#047857] bg-[#047857] text-white'
                  : 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]'
              }`}
            >
              <GoalIcon className="h-4 w-4" aria-hidden="true" />
            </div>

            <span className="mt-3 text-[11px] font-semibold text-[#D97706]">
              {roadmap.goalTitle}
            </span>

            <span className="mt-0.5 text-sm font-semibold text-[#111827]">
              {destination.title}
            </span>

            <span className="mt-1 line-clamp-2 max-w-[185px] text-xs leading-relaxed text-[#4B5563]">
              {destination.summary}
            </span>

            <span
              className={`mt-2 text-[11px] font-semibold tabular-nums ${
                destination.status === 'completed' ? 'text-[#047857]' : 'text-[#D97706]'
              }`}
            >
              {destination.status === 'completed'
                ? copy.roadmapGoalReached
                : uiLang === 'tr'
                  ? `${destination.remainingUnits} ${copy.roadmapUnitsToGoal}`
                  : `${destination.remainingUnits} ${
                      destination.remainingUnits === 1 ? 'unit to goal' : copy.roadmapUnitsToGoal
                    }`}
            </span>
          </li>
        </ol>
      </div>

      {/* Mobile Vertical Connected Milestone Path */}
      <ol className="mt-5 md:hidden">
        {roadmap.unitNodes.map((node) => {
          const isCompleted = node.status === 'completed';
          const isCurrent = node.status === 'current';
          return (
            <li key={node.unit.id} className="relative pb-5">
              {/* Continuous vertical connector bridging seamlessly into the next node */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-[15px] top-8 bottom-0 w-0.5 ${
                  isCompleted ? 'bg-[#0F766E]' : 'bg-[#E7E5E0]'
                }`}
              />

              <button
                type="button"
                data-testid={`roadmap-mobile-node-0${node.unit.order}`}
                onClick={() => onSelectUnit(node.unit)}
                className="group flex w-full items-start gap-3.5 text-left cursor-pointer"
              >
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-sans text-[11px] font-bold tabular-nums transition-colors ${
                    isCompleted
                      ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                      : isCurrent
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-[#E7E5E0] bg-white text-[#4B5563] group-hover:border-[#0F766E]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  ) : (
                    `0${node.unit.order}`
                  )}
                </span>

                <span className="min-w-0 flex-1 pt-0.5">
                  <span className="flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
                    <span className="font-semibold text-[#4B5563]">
                      {uiLang === 'tr' ? `Ünite 0${node.unit.order}` : `Unit 0${node.unit.order}`} ·{' '}
                      {node.unit.level}
                    </span>
                    <span
                      className={`font-semibold ${
                        isCompleted
                          ? 'text-[#047857]'
                          : isCurrent
                            ? 'text-[#0F766E]'
                            : 'text-[#6B7280]'
                      }`}
                    >
                      {isCompleted
                        ? copy.completedLabel
                        : isCurrent
                          ? copy.roadmapNextStep
                          : copy.roadmapUpcoming}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-[#111827] group-hover:text-[#0F766E] transition-colors">
                    {node.milestoneTitle}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#4B5563]">
                    {node.milestoneSummary}
                  </span>
                </span>
              </button>
            </li>
          );
        })}

        {/* Mobile Terminal Goal Destination */}
        <li className="relative flex gap-3.5">
          <div className="flex flex-col items-center shrink-0">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                destination.status === 'completed'
                  ? 'border-[#047857] bg-[#047857] text-white'
                  : 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]'
              }`}
            >
              <GoalIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
              <span className="font-semibold text-[#D97706]">{roadmap.goalTitle}</span>
              <span
                className={`font-semibold ${
                  destination.status === 'completed' ? 'text-[#047857]' : 'text-[#D97706]'
                }`}
              >
                {destination.status === 'completed'
                  ? copy.roadmapGoalReached
                  : uiLang === 'tr'
                    ? `${destination.remainingUnits} ${copy.roadmapUnitsToGoal}`
                    : `${destination.remainingUnits} ${
                        destination.remainingUnits === 1 ? 'unit to goal' : copy.roadmapUnitsToGoal
                      }`}
              </span>
            </div>
            <p className="mt-0.5 text-sm font-semibold text-[#111827]">{destination.title}</p>
            <p className="mt-0.5 text-xs text-[#4B5563]">{destination.summary}</p>
          </div>
        </li>
      </ol>
    </section>
  );
}
