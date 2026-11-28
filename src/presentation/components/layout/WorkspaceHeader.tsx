import { Flame } from 'lucide-react';
import { toast } from 'sonner';
import type { DailyGoalProgress, StudyStreakStats } from '../../../domain/engine/analyticsEngine';
import type { ThemeMode } from '../../../domain/engine/theme';
import type { AppTab, CefrLevel, GoalPatch, LearningGoal, UiLang, UserState } from '../../../domain/types/language';
import { GOAL_LABELS, UI_COPY } from '../../i18n/uiCopy';
import { BrandIcon } from '../common/BrandIcon';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { ThemeToggleButton } from '../common/ThemeToggleButton';
import { HeaderDailyGoalRing } from '../profile/HeaderDailyGoalRing';
import { QuickSetupMenu } from '../profile/QuickSetupMenu';

interface WorkspaceHeaderProps {
  uiLang: UiLang;
  theme: ThemeMode;
  activeTab: AppTab;
  user: UserState;
  dailyGoalProgress: DailyGoalProgress;
  studyStreak: StudyStreakStats;
  dueNotesCount: number;
  showReviewNowBadge: boolean;
  onToggleTheme: () => void;
  onChangeUiLang: (lang: UiLang) => void;
  onNavigateTab: (tab: AppTab, options?: { openReview?: boolean; openDailyGoal?: boolean }) => void;
  onUpdateGoal: (patch: GoalPatch) => void;
  onOpenAuth: () => void;
}

export function WorkspaceHeader({
  uiLang,
  theme,
  activeTab,
  user,
  dailyGoalProgress,
  studyStreak,
  dueNotesCount,
  showReviewNowBadge,
  onToggleTheme,
  onChangeUiLang,
  onNavigateTab,
  onUpdateGoal,
  onOpenAuth,
}: WorkspaceHeaderProps) {
  const copy = UI_COPY[uiLang];

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'learn', label: copy.nav.curriculum },
    { id: 'practice', label: copy.nav.practice },
    { id: 'community', label: copy.nav.community },
    { id: 'notebook', label: copy.nav.notebook },
    { id: 'profile', label: copy.nav.profile },
  ];

  const handleSelectGoal = (nextGoal: LearningGoal) => {
    if (nextGoal === user.goal) return;
    onUpdateGoal({ goal: nextGoal });
    toast.success(
      uiLang === 'tr'
        ? `Öğrenme hedefi güncellendi: ${GOAL_LABELS[nextGoal].tr}`
        : `Learning goal updated: ${GOAL_LABELS[nextGoal].en}`
    );
  };

  const handleSelectLevel = (nextLevel: CefrLevel) => {
    if (nextLevel === user.level) return;
    onUpdateGoal({ level: nextLevel });
    toast.success(
      uiLang === 'tr'
        ? `Hedef seviye güncellendi: ${nextLevel}`
        : `Target level updated: ${nextLevel}`
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E5E0] bg-[#FAF9F6]/95 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-6 px-3 py-2.5 sm:px-8 sm:py-3.5">
        <button
          type="button"
          onClick={() => onNavigateTab('learn')}
          className="inline-flex items-center gap-2 sm:gap-2.5 font-serif text-lg sm:text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandIcon size={28} className="h-6 w-6 sm:h-7 sm:w-7" />
          <span>LexiPair</span>
        </button>

        <nav
          aria-label={uiLang === 'tr' ? 'Çalışma alanı sekmeleri' : 'Workspace tabs'}
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            const showBadge = item.id === 'notebook' && showReviewNowBadge;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onNavigateTab(item.id, {
                    openReview: item.id === 'notebook' && showReviewNowBadge,
                  })
                }
                className={`inline-flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#0F766E] font-semibold'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                <span
                  className={
                    active ? 'underline decoration-2 underline-offset-[10px]' : undefined
                  }
                >
                  {item.label}
                </span>
                {showBadge && (
                  <span
                    data-testid="notebook-review-badge"
                    title={
                      uiLang === 'tr'
                        ? `${dueNotesCount} not tekrar bekliyor`
                        : `${dueNotesCount} notes due for review`
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#B45309] tabular-nums"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
                    <span>{copy.nav.reviewNow}</span>
                    <span>({dueNotesCount})</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <HeaderDailyGoalRing
            uiLang={uiLang}
            progress={dailyGoalProgress}
            onClick={() => onNavigateTab('profile', { openDailyGoal: true })}
          />

          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            title={
              uiLang === 'tr'
                ? `${copy.nav.streakLabel}: ${studyStreak.currentStreak} gün · ${copy.profile.longestStreak}: ${studyStreak.longestStreak} gün`
                : `${copy.nav.streakLabel}: ${studyStreak.currentStreak} days · ${copy.profile.longestStreak}: ${studyStreak.longestStreak} days`
            }
            aria-label={
              uiLang === 'tr'
                ? `${copy.nav.streakLabel}: ${studyStreak.currentStreak} gün`
                : `${copy.nav.streakLabel}: ${studyStreak.currentStreak} days`
            }
            className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border px-2 py-1.5 sm:px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              studyStreak.currentStreak > 0
                ? 'border-[#E7E5E0] bg-white text-[#111827] hover:border-[#D97706]'
                : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#4B5563] hover:border-[#0F766E]'
            }`}
          >
            <Flame
              className={`h-3.5 w-3.5 shrink-0 ${
                studyStreak.currentStreak > 0
                  ? 'text-[#D97706] fill-[#D97706]/20'
                  : 'text-[#9CA3AF]'
              }`}
              aria-hidden="true"
            />
            <span className="font-bold">{studyStreak.currentStreak}</span>
            <span className="hidden sm:inline font-medium text-[#4B5563]">
              {uiLang === 'tr' ? copy.nav.streakShort : copy.profile.daysShort}
            </span>
          </button>

          <QuickSetupMenu
            uiLang={uiLang}
            level={user.level}
            goal={user.goal}
            onSelectGoal={handleSelectGoal}
            onSelectLevel={handleSelectLevel}
            onOpenFullProfile={() => onNavigateTab('profile')}
          />

          <ThemeToggleButton theme={theme} uiLang={uiLang} onToggle={onToggleTheme} />

          <LanguageSwitcher uiLang={uiLang} onChange={onChangeUiLang} />

          {!user.isAuthenticated ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-lg bg-[#0F766E] px-2.5 py-2 sm:px-3.5 text-xs font-semibold text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.nav.signIn}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigateTab('profile')}
              className="max-w-[110px] truncate rounded-lg border border-[#E7E5E0] bg-white px-2.5 py-1.5 sm:px-3 text-xs font-semibold text-[#111827] hover:border-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user.displayName}
            </button>
          )}
        </div>
      </div>

      {/* Mobile horizontal navigation strip */}
      <nav
        aria-label={uiLang === 'tr' ? 'Mobil gezinme' : 'Mobile navigation'}
        className="flex md:hidden items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-[#E7E5E0] px-3 py-2 text-xs font-semibold"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          const showBadge = item.id === 'notebook' && showReviewNowBadge;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onNavigateTab(item.id, {
                  openReview: item.id === 'notebook' && showReviewNowBadge,
                })
              }
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active ? 'bg-[#0F766E] text-white' : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              <span>{item.label}</span>
              {showBadge && (
                <span
                  data-testid="notebook-review-badge-mobile"
                  className="inline-flex items-center gap-1 rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#B45309] tabular-nums"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
                  <span>{copy.nav.reviewNow}</span>
                  <span>({dueNotesCount})</span>
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
