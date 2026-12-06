import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Flag,
  MessageSquareText,
  Search,
  X,
} from 'lucide-react';
import type { LangCode, LearningGoal, QuizAttempt, UiLang, Unit } from '../../../domain/types/language';
import { LANGUAGE_META, UI_COPY, getLangDisplayName } from '../../i18n/uiCopy';
import { ALL_UNITS, getUnitsByLang } from '../../../infrastructure/data/curriculum';
import { computeNextLanguageMilestone } from '../../../domain/engine/milestones';
import { findStaleCompletedUnits } from '../../../domain/engine/quizRefresh';
import { filterUnitsByQuery } from '../../../domain/engine/unitSearch';
import { computeUnitQuizProgress } from '../../../domain/engine/unitProgress';
import { ProgressRing } from '../common/ProgressRing';
import { QuizRefreshBanner } from './QuizRefreshBanner';
import { RapidFireQuizModal } from './RapidFireQuizModal';
import { GoalRoadmap } from './GoalRoadmap';

interface LearningPathProps {
  targetLang: LangCode;
  goal: LearningGoal;
  uiLang: UiLang;
  completedUnits: string[];
  quizHistory: QuizAttempt[];
  onSelectUnit: (unit: Unit) => void;
  onJumpToPractice: (unit: Unit) => void;
  onCompleteRapidFire: (unitId: string, score: number, total: number) => void;
  onSaveRefreshMistake: (
    front: string,
    back: string,
    note: string,
    unitId: string,
    lang: LangCode
  ) => void;
}

export function LearningPath({
  targetLang,
  goal,
  uiLang,
  completedUnits,
  quizHistory,
  onSelectUnit,
  onJumpToPractice,
  onCompleteRapidFire,
  onSaveRefreshMistake,
}: LearningPathProps) {
  const copy = UI_COPY[uiLang].learn;
  const reducedMotion = useReducedMotion();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [refreshQueueIndex, setRefreshQueueIndex] = useState(0);
  const [activeRefreshUnit, setActiveRefreshUnit] = useState<Unit | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const units = useMemo(() => getUnitsByLang(targetLang), [targetLang]);
  const completedCount = units.filter((u) => completedUnits.includes(u.id)).length;
  const progressPct = Math.round((completedCount / units.length) * 100);
  const totalMinutes = units.reduce((acc, u) => acc + u.estimatedMinutes, 0);
  const completedMinutes = units
    .filter((u) => completedUnits.includes(u.id))
    .reduce((acc, u) => acc + u.estimatedMinutes, 0);

  const nextMilestone = computeNextLanguageMilestone({
    targetLang,
    completedUnits,
    allUnits: ALL_UNITS,
    uiLang,
  });

  const staleCandidates = useMemo(
    () =>
      findStaleCompletedUnits({
        completedUnits,
        quizHistory,
        allUnits: units,
        targetLang,
      }),
    [completedUnits, quizHistory, units, targetLang]
  );

  const safeQueueIndex =
    staleCandidates.length > 0 ? refreshQueueIndex % staleCandidates.length : 0;
  const staleCandidate = staleCandidates[safeQueueIndex] ?? null;

  const firstIncompleteUnitId =
    units.find((u) => !completedUnits.includes(u.id))?.id ?? null;

  const filteredMatches = useMemo(
    () => filterUnitsByQuery(units, searchQuery, uiLang),
    [units, searchQuery, uiLang]
  );

  const isSearching = searchQuery.trim().length > 0;
  const langDisplayName = getLangDisplayName(targetLang, uiLang);
  const searchPlaceholder =
    uiLang === 'tr'
      ? `${langDisplayName} ${copy.searchPlaceholderSuffix}`
      : `Search ${langDisplayName} ${copy.searchPlaceholderSuffix}`;

  return (
    <section aria-labelledby="learning-path-heading" className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#E7E5E0] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0F766E]">
            {LANGUAGE_META[targetLang].nativeName} · {getLangDisplayName(targetLang, uiLang)}
          </p>
          <h1 id="learning-path-heading" className="mt-1 font-serif text-3xl font-semibold text-[#111827]">
            {copy.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5563]">{copy.subtitle}</p>
        </div>

        <p className="text-xs font-medium text-[#4B5563] tabular-nums whitespace-nowrap">
          {completedMinutes} / {totalMinutes}{' '}
          {uiLang === 'tr' ? 'dk müfredat süresi' : 'min curriculum'}
        </p>
      </div>

      {/* Progression Summary Cards: Total Units Completed & Next Milestone */}
      <div
        data-testid="learning-path-summary"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {/* Card 1: Total Units Completed for Active Language */}
        <div
          data-testid="summary-card-completed"
          className="studio-card flex flex-col justify-between gap-4 rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#4B5563]">
                {copy.totalUnitsCompleted}
              </p>
              <p className="mt-2 font-sans text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
                {completedCount}
                <span className="text-lg font-medium text-[#9CA3AF]"> / {units.length}</span>
              </p>
              <p className="mt-1 text-xs text-[#4B5563] tabular-nums">
                {getLangDisplayName(targetLang, uiLang)} · {completedMinutes} / {totalMinutes}{' '}
                {uiLang === 'tr' ? 'dk tamamlandı' : 'min completed'}
              </p>
            </div>

            <ProgressRing
              percentage={progressPct}
              size={64}
              strokeWidth={5.5}
              label={uiLang === 'tr' ? `%${progressPct}` : `${progressPct}%`}
              sublabel={uiLang === 'tr' ? 'tamam' : 'done'}
            />
          </div>

          {/* Segmented unit completion track */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              {units.map((u) => {
                const done = completedUnits.includes(u.id);
                return (
                  <div
                    key={u.id}
                    title={`${uiLang === 'tr' ? `Ünite ${u.order}` : `Unit ${u.order}`}: ${u.title[uiLang]}`}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      done ? 'bg-[#0F766E]' : 'bg-[#E7E5E0]'
                    }`}
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#6B7280] tabular-nums">
              {units.map((u) => {
                const done = completedUnits.includes(u.id);
                return (
                  <span
                    key={u.id}
                    className={done ? 'font-semibold text-[#0F766E]' : undefined}
                  >
                    {uiLang === 'tr' ? `Ünite 0${u.order}` : `Unit 0${u.order}`}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 2: Next Milestone for Active Language */}
        <div
          data-testid="summary-card-milestone"
          className="studio-card flex flex-col justify-between gap-4 rounded-2xl border border-[#E7E5E0] bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#4B5563]">
                  {copy.nextMilestone}
                </p>
                <span
                  className={`text-xs font-semibold tabular-nums whitespace-nowrap ${
                    nextMilestone.isLanguageComplete ? 'text-[#047857]' : 'text-[#D97706]'
                  }`}
                >
                  {nextMilestone.isLanguageComplete
                    ? copy.milestoneAchieved
                    : uiLang === 'tr'
                      ? `${nextMilestone.remainingUnits} ${copy.unitsRemaining}`
                      : `${nextMilestone.remainingUnits} ${
                          nextMilestone.remainingUnits === 1 ? 'unit left' : copy.unitsRemaining
                        }`}
                </span>
              </div>

              <h2 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#111827]">
                {nextMilestone.title}
              </h2>
              <p className="mt-1 truncate text-xs text-[#4B5563]" title={nextMilestone.subtitle}>
                {nextMilestone.subtitle}
              </p>
            </div>

            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                nextMilestone.isLanguageComplete
                  ? 'border-[#047857]/30 bg-[#ECFDF5] text-[#047857]'
                  : 'border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]'
              }`}
            >
              {nextMilestone.isLanguageComplete ? (
                <Award className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Flag className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* Milestone progress bar & direct next-unit action */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <div
                role="progressbar"
                aria-label={`${copy.nextMilestone} — ${nextMilestone.title}`}
                aria-valuenow={nextMilestone.progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#E7E5E0]"
              >
                <motion.div
                  data-testid="milestone-progress-fill"
                  key={`${targetLang}-${nextMilestone.isLanguageComplete ? 'complete' : 'active'}`}
                  initial={
                    reducedMotion
                      ? { scaleX: nextMilestone.progressPct / 100 }
                      : { scaleX: nextMilestone.isLanguageComplete ? 0.65 : 0 }
                  }
                  animate={{ scaleX: nextMilestone.progressPct / 100 }}
                  transition={{
                    duration: reducedMotion ? 0.01 : nextMilestone.isLanguageComplete ? 0.85 : 0.45,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`h-full w-full origin-left rounded-full will-change-transform ${
                    nextMilestone.isLanguageComplete ? 'bg-[#047857]' : 'bg-[#D97706]'
                  }`}
                />
                {nextMilestone.isLanguageComplete && !reducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: '-100%', opacity: 0 }}
                    animate={{ x: '260%', opacity: [0, 0.5, 0] }}
                    transition={{ duration: 0.9, delay: 0.75, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent will-change-transform"
                  />
                )}
              </div>
              <span className="text-xs font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                {nextMilestone.currentCount} / {nextMilestone.targetCount}
              </span>
            </div>

            {nextMilestone.nextUnit && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onSelectUnit(nextMilestone.nextUnit!)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  <span>
                    {copy.continueNextUnit} (
                    {uiLang === 'tr'
                      ? `Ünite 0${nextMilestone.nextUnit.order}`
                      : `Unit 0${nextMilestone.nextUnit.order}`}
                    )
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Soft Quiz Refresh Banner for completed units untouched > 7 days */}
      <AnimatePresence mode="wait" initial={false}>
        {staleCandidate && !bannerDismissed && (
          <QuizRefreshBanner
            key={staleCandidate.unit.id}
            uiLang={uiLang}
            candidate={staleCandidate}
            queueIndex={safeQueueIndex}
            queueTotal={staleCandidates.length}
            onNextCandidate={() =>
              setRefreshQueueIndex((prev) => (prev + 1) % staleCandidates.length)
            }
            onStartRecap={() => setActiveRefreshUnit(staleCandidate.unit)}
            onDismiss={() => setBannerDismissed(true)}
          />
        )}
      </AnimatePresence>

      {/* Goal Milestone Roadmap connecting units toward selected onboarding goal */}
      <GoalRoadmap
        targetLang={targetLang}
        goal={goal}
        units={units}
        completedUnits={completedUnits}
        quizHistory={quizHistory}
        uiLang={uiLang}
        onSelectUnit={onSelectUnit}
      />

      {/* Unit Search Bar (filters active target-language units by title or grammar topics) */}
      <div
        role="search"
        data-testid="learning-path-search"
        className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative flex-1">
          <label htmlFor="learning-path-unit-search" className="sr-only">
            {copy.searchLabel} ({langDisplayName})
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="learning-path-unit-search"
            data-testid="learning-path-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            autoComplete="off"
            className="w-full rounded-xl border border-[#E7E5E0] bg-white py-3 pl-10 pr-11 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#0F766E] focus:outline-none transition-colors"
          />
          {isSearching && (
            <button
              type="button"
              data-testid="learning-path-search-clear"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label={copy.searchClear}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#FAF9F6] hover:text-[#111827] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p
          data-testid="learning-path-search-count"
          aria-live="polite"
          className="text-xs font-medium text-[#4B5563] tabular-nums whitespace-nowrap sm:pl-2"
        >
          {filteredMatches.length} / {units.length}{' '}
          {uiLang === 'tr' ? `${langDisplayName} ünitesi` : `${langDisplayName} units`}
        </p>
      </div>

      {/* Connected Editorial Unit Progression Path */}
      {filteredMatches.length === 0 ? (
        <div
          data-testid="learning-path-search-empty"
          className="rounded-2xl border border-[#E7E5E0] bg-white px-6 py-10 text-center"
        >
          <p className="font-serif text-lg font-semibold text-[#111827]">
            {copy.searchEmptyTitle}
          </p>
          <p className="mt-1.5 text-sm text-[#4B5563]">
            {uiLang === 'tr'
              ? `${langDisplayName} müfredatında "${searchQuery.trim()}" ile eşleşen ünite yok. ${copy.searchEmptyHint}`
              : `No ${langDisplayName} units match "${searchQuery.trim()}". ${copy.searchEmptyHint}`}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              searchInputRef.current?.focus();
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#0F766E] hover:border-[#0F766E] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.searchClear}</span>
          </button>
        </div>
      ) : (
        <ol data-testid="learning-path-unit-list" className="relative space-y-5">
          {filteredMatches.map(({ unit, matchedGrammarTopic }, idx) => {
            const isCompleted = completedUnits.includes(unit.id);
            const isCurrent = unit.id === firstIncompleteUnitId;
            const isLast = idx === filteredMatches.length - 1;
            const unitProgress = computeUnitQuizProgress(unit.id, quizHistory, isCompleted);
            const formattedPct =
              uiLang === 'tr' ? `%${unitProgress.percentage}` : `${unitProgress.percentage}%`;

            const progressStatusText = unitProgress.hasAttempts
              ? `${unitProgress.bestScore}/${unitProgress.bestTotal} ${copy.unitProgressCorrect}`
              : unitProgress.status === 'mastered'
                ? copy.unitProgressMastered
                : copy.unitProgressNotStarted;

            return (
              <li
                key={unit.id}
                data-testid={`learning-path-unit-${unit.id}`}
                className="relative flex gap-4 sm:gap-5"
              >
                {/* Vertical Timeline Rail & Node */}
                <div className="hidden sm:flex flex-col items-center pt-6 shrink-0">
                  <div
                    aria-hidden="true"
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 font-sans text-xs font-bold tabular-nums transition-colors ${
                      isCompleted
                        ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                        : isCurrent
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-[#E7E5E0] bg-white text-[#4B5563]'
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : `0${unit.order}`}
                  </div>
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`mt-2 w-0.5 flex-1 rounded-full ${
                        isCompleted ? 'bg-[#0F766E]/40' : 'bg-[#E7E5E0]'
                      }`}
                    />
                  )}
                </div>

                {/* Unit Card + Subtle Progress Bar Directly Beneath Card */}
                <div className="min-w-0 flex-1">
                  <div
                    className={`studio-card rounded-2xl border bg-white p-6 transition-all ${
                      isCurrent
                        ? 'border-[#0F766E]/45'
                        : 'border-[#E7E5E0] hover:border-[#0F766E]/40'
                    }`}
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563] tabular-nums">
                          <span className="font-semibold text-[#0F766E]">
                            {uiLang === 'tr' ? `Ünite 0${unit.order}` : `Unit 0${unit.order}`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{unit.level}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {unit.estimatedMinutes} {uiLang === 'tr' ? 'dk' : 'min'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {unit.vocab.length} {uiLang === 'tr' ? 'kalıp' : 'phrases'}
                          </span>
                          {unitProgress.hasAttempts && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#D97706]">
                                {copy.bestScore}: {formattedPct}
                              </span>
                            </>
                          )}
                          {isCompleted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                {copy.completedLabel}
                              </span>
                            </>
                          )}
                        </div>

                        <h2 className="font-serif text-xl font-semibold text-[#111827]">
                          {unit.title[uiLang]}
                        </h2>
                        <p className="max-w-2xl text-sm leading-relaxed text-[#4B5563]">
                          {unit.subtitle[uiLang]}
                        </p>

                        {/* Grammar Topic & Mission Preview Lines */}
                        <div className="space-y-1 pt-1 text-xs text-[#4B5563]">
                          <p>
                            <span className="font-semibold text-[#0F766E]">
                              {matchedGrammarTopic
                                ? `${copy.searchMatchedGrammar}:`
                                : `${copy.searchGrammarLabel}:`}
                            </span>{' '}
                            {matchedGrammarTopic ?? unit.grammar.title[uiLang]}
                          </p>
                          <p>
                            <span className="font-semibold text-[#D97706]">{copy.missionBadge}:</span>{' '}
                            {unit.mission.title[uiLang]} —{' '}
                            {unit.mission.targetWords.map((w) => w.label).join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onJumpToPractice(unit)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#111827] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{uiLang === 'tr' ? 'Pratik Odası' : 'Practice Room'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectUnit(unit)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{isCompleted ? copy.reviewUnit : copy.openUnit}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Subtle Visual Quiz Completion Progress Bar Beneath Unit Card */}
                  <div
                    data-testid={`unit-progress-bar-${unit.id}`}
                    className="mt-2 px-1"
                  >
                    <div
                      role="progressbar"
                      aria-label={`${unit.title[uiLang]} — ${copy.unitProgressLabel}`}
                      aria-valuenow={unitProgress.percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5E0]"
                    >
                      <motion.div
                        initial={
                          reducedMotion
                            ? { scaleX: unitProgress.percentage / 100 }
                            : { scaleX: 0 }
                        }
                        animate={{ scaleX: unitProgress.percentage / 100 }}
                        transition={{
                          duration: reducedMotion ? 0.01 : 0.45,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`h-full w-full origin-left rounded-full ${
                          unitProgress.status === 'mastered'
                            ? 'bg-[#0F766E]'
                            : unitProgress.status === 'in-progress'
                              ? 'bg-[#D97706]'
                              : 'bg-transparent'
                        }`}
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] tabular-nums">
                      <span className="text-[#6B7280]">
                        {copy.unitProgressLabel}
                        <span aria-hidden="true" className="mx-1.5 text-[#9CA3AF]">
                          ·
                        </span>
                        {progressStatusText}
                      </span>

                      <span
                        data-testid={`unit-progress-pct-${unit.id}`}
                        className={`font-semibold whitespace-nowrap ${
                          unitProgress.status === 'mastered'
                            ? 'text-[#047857]'
                            : unitProgress.status === 'in-progress'
                              ? 'text-[#D97706]'
                              : 'text-[#6B7280]'
                        }`}
                      >
                        {formattedPct}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <RapidFireQuizModal
        unit={activeRefreshUnit}
        uiLang={uiLang}
        onClose={() => setActiveRefreshUnit(null)}
        onSaveMistake={onSaveRefreshMistake}
        onCompleteRecap={onCompleteRapidFire}
      />
    </section>
  );
}
