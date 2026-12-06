import { memo } from 'react';
import { BookMarked, BookOpen, MessageSquareText, User, Users } from 'lucide-react';
import type { AppTab, UiLang } from '../../../domain/types/language';
import { UI_COPY } from '../../i18n/uiCopy';

interface MobileBottomNavProps {
  uiLang: UiLang;
  activeTab: AppTab;
  dueNotesCount: number;
  showReviewNowBadge: boolean;
  onNavigateTab: (tab: AppTab, options?: { openReview?: boolean }) => void;
}

const TAB_ICONS: Record<AppTab, typeof BookOpen> = {
  learn: BookOpen,
  practice: MessageSquareText,
  community: Users,
  notebook: BookMarked,
  profile: User,
};

export const MobileBottomNav = memo(function MobileBottomNav({
  uiLang,
  activeTab,
  dueNotesCount,
  showReviewNowBadge,
  onNavigateTab,
}: MobileBottomNavProps) {
  const copy = UI_COPY[uiLang];

  const items: { id: AppTab; label: string }[] = [
    { id: 'learn', label: copy.nav.curriculum },
    { id: 'practice', label: copy.nav.practice },
    { id: 'community', label: copy.nav.community },
    { id: 'notebook', label: copy.nav.notebook },
    { id: 'profile', label: copy.nav.profile },
  ];

  return (
    <nav
      aria-label={uiLang === 'tr' ? 'Mobil alt gezinme' : 'Mobile bottom navigation'}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7E5E0] bg-[#FAF9F6]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-1.5 py-1">
        {items.map((item) => {
          const Icon = TAB_ICONS[item.id];
          const active = activeTab === item.id;
          const showBadge = item.id === 'notebook' && showReviewNowBadge;

          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() =>
                onNavigateTab(item.id, {
                  openReview: item.id === 'notebook' && showReviewNowBadge,
                })
              }
              className={`relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] transition-colors cursor-pointer ${
                active
                  ? 'font-semibold text-[#0F766E]'
                  : 'font-medium text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 h-0.5 w-6 rounded-full bg-[#0F766E]"
                />
              )}
              <span className="relative inline-flex">
                <Icon
                  className={`h-4 w-4 transition-transform ${active ? 'scale-105 stroke-[2.3]' : ''}`}
                  aria-hidden="true"
                />
                {showBadge && (
                  <span
                    data-testid="notebook-review-badge-mobile"
                    aria-label={`${dueNotesCount}`}
                    className="absolute -right-2.5 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-[#D97706] px-1 py-0.5 text-[9px] font-bold leading-none text-white tabular-nums"
                  >
                    {dueNotesCount > 9 ? '9+' : dueNotesCount}
                  </span>
                )}
              </span>
              <span className="max-w-full truncate leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});
