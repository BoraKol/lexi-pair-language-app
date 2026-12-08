import { Suspense, lazy, useCallback, useState } from 'react';
import { motion } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { useTheme } from './application/hooks/useTheme';
import { useUiLanguage } from './application/hooks/useUiLanguage';
import { useWorkspaceState } from './application/hooks/useWorkspaceState';
import { EASE_OUT_EXPO } from './domain/constants/language';
import { formatMilestoneCopy, type MilestoneAchievement } from './domain/engine/milestones';
import type { AppTab, GoalPatch, PeerProfile, Unit } from './domain/types/language';
import { AI_PARTNERS_BY_LANG } from './infrastructure/data/demoCommunityData';
import { ErrorBoundary } from './presentation/components/common/ErrorBoundary';
import { LandingPage } from './presentation/components/landing/LandingPage';
import { MobileBottomNav } from './presentation/components/layout/MobileBottomNav';
import { TargetLanguageBar } from './presentation/components/layout/TargetLanguageBar';
import { WorkspaceHeader } from './presentation/components/layout/WorkspaceHeader';
import { LanguageCompletionCelebration } from './presentation/components/learn/LanguageCompletionCelebration';
import { LearningPath } from './presentation/components/learn/LearningPath';
import { MilestoneToast } from './presentation/components/learn/MilestoneToast';

// Lazy-loaded feature views for optimal initial bundle size & code splitting
const AuthModal = lazy(() =>
  import('./presentation/components/auth/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const UnitPlayer = lazy(() =>
  import('./presentation/components/learn/UnitPlayer').then((m) => ({ default: m.UnitPlayer }))
);
const PeerLobby = lazy(() =>
  import('./presentation/components/practice/PeerLobby').then((m) => ({ default: m.PeerLobby }))
);
const PracticeRoom = lazy(() =>
  import('./presentation/components/practice/PracticeRoom').then((m) => ({
    default: m.PracticeRoom,
  }))
);
const CommunityFeed = lazy(() =>
  import('./presentation/components/community/CommunityFeed').then((m) => ({
    default: m.CommunityFeed,
  }))
);
const NotebookReview = lazy(() =>
  import('./presentation/components/notebook/NotebookReview').then((m) => ({
    default: m.NotebookReview,
  }))
);
const ProfileStats = lazy(() =>
  import('./presentation/components/profile/ProfileStats').then((m) => ({
    default: m.ProfileStats,
  }))
);

function ViewFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading view"
      className="space-y-6 animate-pulse"
    >
      <div className="border-b border-[#E7E5E0] pb-6 space-y-2.5">
        <div className="h-3 w-28 rounded-full bg-[#E7E5E0]" />
        <div className="h-8 w-64 rounded-lg bg-[#E7E5E0]" />
        <div className="h-4 w-96 max-w-full rounded-md bg-[#E7E5E0]/75" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-36 rounded-2xl border border-[#E7E5E0] bg-white p-5" />
        <div className="h-36 rounded-2xl border border-[#E7E5E0] bg-white p-5" />
      </div>
      <div className="h-52 rounded-2xl border border-[#E7E5E0] bg-white p-5" />
    </div>
  );
}

export default function App() {
  const { uiLang, setUiLang } = useUiLanguage();
  const { theme, toggleTheme } = useTheme();

  const [inApp, setInApp] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    }
    return false;
  });

  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMounted, setAuthModalMounted] = useState(false);
  const [notebookReviewTrigger, setNotebookReviewTrigger] = useState(0);

  const openAuthModal = useCallback(() => {
    setAuthModalMounted(true);
    setAuthModalOpen(true);
  }, []);
  const [dailyGoalModalTrigger, setDailyGoalModalTrigger] = useState(0);
  const [activeUnit, setActiveUnit] = useState<Unit | null>(null);
  const [activeRoom, setActiveRoom] = useState<{
    peer: PeerProfile;
    unit: Unit;
    mode: 'ai' | 'realtime';
  } | null>(null);

  const handleMilestoneAchieved = useCallback(
    (achievement: MilestoneAchievement) => {
      const milestoneCopy = formatMilestoneCopy(achievement, uiLang);
      toast.custom(
        (toastId) => (
          <MilestoneToast
            copy={milestoneCopy}
            closeLabel={uiLang === 'tr' ? 'Bildirimi kapat' : 'Dismiss notification'}
            onViewProgress={() => {
              setActiveUnit(null);
              setActiveRoom(null);
              setActiveTab('profile');
            }}
            onDismiss={() => toast.dismiss(toastId)}
          />
        ),
        { duration: 7500 }
      );
    },
    [uiLang]
  );

  const handleAuthenticatedHydrated = useCallback(() => {
    setInApp(true);
  }, []);

  const workspace = useWorkspaceState({
    uiLang,
    onMilestoneAchieved: handleMilestoneAchieved,
    onAuthenticatedHydrated: handleAuthenticatedHydrated,
  });

  const handleNavigateTab = useCallback(
    (tab: AppTab, options?: { openReview?: boolean; openDailyGoal?: boolean }) => {
      setActiveTab(tab);
      setActiveUnit(null);
      if (tab !== 'practice') setActiveRoom(null);
      if (options?.openReview) {
        setNotebookReviewTrigger((prev) => prev + 1);
      }
      if (options?.openDailyGoal) {
        setDailyGoalModalTrigger((prev) => prev + 1);
      }
    },
    []
  );

  const handleUpdateGoal = useCallback(
    (patch: GoalPatch) => {
      workspace.updateGoal(patch);
      if (patch.targetLang) {
        setActiveUnit(null);
        setActiveRoom(null);
      }
    },
    [workspace]
  );

  const handleStartDemo = useCallback(() => {
    setInApp(true);
    setAuthModalOpen(false);
    toast.success(
      uiLang === 'tr'
        ? 'Çalışma alanın hazır — ilerlemen bu cihazda otomatik olarak kaydedilir.'
        : 'Your workspace is ready — progress is saved automatically on this device.'
    );
  }, [uiLang]);

  const handleExitDemo = useCallback(() => {
    setActiveUnit(null);
    setActiveRoom(null);
    setInApp(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('autostart')) {
        url.searchParams.delete('autostart');
        window.history.replaceState({}, '', url.toString());
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    toast.info(
      uiLang === 'tr'
        ? 'Tanıtım sayfasına dönüldü — misafir ilerlemen bu cihazda saklanıyor.'
        : 'Returned to the landing page — your guest progress stays saved on this device.'
    );
  }, [uiLang]);

  const handleSignOut = useCallback(async () => {
    await workspace.signOutUser();
    setInApp(false);
    setActiveUnit(null);
    setActiveRoom(null);
  }, [workspace]);

  const handleResetDemo = useCallback(() => {
    workspace.resetDemo();
    setActiveUnit(null);
    setActiveRoom(null);
  }, [workspace]);

  const handleOpenPracticeRoomForUnit = useCallback(
    (unit: Unit) => {
      const partner = AI_PARTNERS_BY_LANG[unit.lang];
      setActiveUnit(null);
      setActiveTab('practice');
      setActiveRoom({ peer: partner, unit, mode: 'ai' });
      toast.success(
        uiLang === 'tr'
          ? `${partner.displayName} ile ${unit.mission.title.tr} odası açıldı.`
          : `Opened ${unit.mission.title.en} room with ${partner.displayName}.`
      );
    },
    [uiLang]
  );

  const handlePublishPost = useCallback(
    async (unit: Unit, body: string) => {
      await workspace.publishCommunityPost(unit, body);
      setActiveUnit(null);
      setActiveTab('community');
    },
    [workspace]
  );

  return (
    <ErrorBoundary>
      <Toaster
        position="top-right"
        theme={theme}
        richColors
        offset={{ top: 68, right: 20 }}
        mobileOffset={{ top: 108, left: 12, right: 12 }}
      />

      {!inApp ? (
        <LandingPage
          uiLang={uiLang}
          onToggleUiLang={setUiLang}
          theme={theme}
          onToggleTheme={toggleTheme}
          nativeLang={workspace.user.nativeLang}
          targetLang={workspace.user.targetLang}
          level={workspace.user.level}
          goal={workspace.user.goal}
          onUpdateSetup={handleUpdateGoal}
          onOpenAuth={openAuthModal}
          onStartDemo={handleStartDemo}
        />
      ) : (
        <div className="min-h-dvh bg-[#FAF9F6] text-[#111827] flex flex-col overflow-x-clip pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-[env(safe-area-inset-bottom)]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F766E] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
          >
            {uiLang === 'tr' ? 'Ana içeriğe geç' : 'Skip to main content'}
          </a>

          <WorkspaceHeader
            uiLang={uiLang}
            theme={theme}
            activeTab={activeTab}
            user={workspace.user}
            dailyGoalProgress={workspace.dailyGoalProgress}
            studyStreak={workspace.studyStreak}
            dueNotesCount={workspace.dueNotesCount}
            showReviewNowBadge={workspace.showReviewNowBadge}
            onToggleTheme={toggleTheme}
            onChangeUiLang={setUiLang}
            onNavigateTab={handleNavigateTab}
            onUpdateGoal={handleUpdateGoal}
            onOpenAuth={openAuthModal}
          />

          <TargetLanguageBar
            uiLang={uiLang}
            user={workspace.user}
            onSelectTargetLang={handleUpdateGoal}
            onOpenProfile={() => handleNavigateTab('profile')}
            onExitDemo={handleExitDemo}
          />

          <main
            id="main-content"
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8"
          >
            <Suspense fallback={<ViewFallback />}>
              <motion.div
                key={`${activeTab}-${activeUnit?.id ?? 'root'}-${activeRoom?.unit.id ?? 'lobby'}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [...EASE_OUT_EXPO] }}
              >
              {activeTab === 'learn' &&
                (!activeUnit ? (
                  <LearningPath
                    key={workspace.user.targetLang}
                    targetLang={workspace.user.targetLang}
                    goal={workspace.user.goal}
                    uiLang={uiLang}
                    completedUnits={workspace.user.completedUnits}
                    quizHistory={workspace.user.quizHistory}
                    onSelectUnit={setActiveUnit}
                    onJumpToPractice={handleOpenPracticeRoomForUnit}
                    onCompleteRapidFire={workspace.completeRapidFire}
                    onSaveRefreshMistake={(front, back, note, unitId, lang) =>
                      workspace.upsertSavedNote(
                        front,
                        back,
                        lang,
                        'quiz-mistake',
                        unitId,
                        undefined,
                        note,
                        true
                      )
                    }
                  />
                ) : (
                  <UnitPlayer
                    unit={activeUnit}
                    uiLang={uiLang}
                    savedNotes={workspace.user.savedNotes}
                    onBack={() => setActiveUnit(null)}
                    onSaveVocab={workspace.saveVocab}
                    onSaveQuizMistake={workspace.saveQuizMistake}
                    onCompleteQuiz={workspace.completeQuiz}
                    onPublishWriting={handlePublishPost}
                    onOpenPracticeRoom={handleOpenPracticeRoomForUnit}
                  />
                ))}

              {activeTab === 'practice' &&
                (!activeRoom ? (
                  <PeerLobby
                    uiLang={uiLang}
                    nativeLang={workspace.user.nativeLang}
                    targetLang={workspace.user.targetLang}
                    userGoal={workspace.user.goal}
                    peers={workspace.allPeers}
                    onStartRoom={(peer, unit, mode) => {
                      setActiveRoom({ peer, unit, mode });
                      toast.success(
                        uiLang === 'tr'
                          ? `${peer.displayName} ile pratik odası açıldı.`
                          : `Practice room opened with ${peer.displayName}.`
                      );
                    }}
                  />
                ) : (
                  <PracticeRoom
                    uiLang={uiLang}
                    userUid={workspace.user.uid}
                    userName={workspace.user.displayName}
                    userLevel={workspace.user.level}
                    isAuthenticated={workspace.user.isAuthenticated}
                    peer={activeRoom.peer}
                    initialUnit={activeRoom.unit}
                    initialMode={activeRoom.mode}
                    onBack={() => setActiveRoom(null)}
                    onSavePhrase={(front, back, lang, unitId, translit) =>
                      workspace.upsertSavedNote(front, back, lang, 'chat', unitId, translit)
                    }
                    onCorrectionGiven={workspace.incrementCorrectionsGiven}
                    onCorrectionReceived={workspace.incrementCorrectionsReceived}
                    onStudyActivity={workspace.recordActivity}
                  />
                ))}

              {activeTab === 'community' && (
                <CommunityFeed
                  uiLang={uiLang}
                  targetLang={workspace.user.targetLang}
                  userLevel={workspace.user.level}
                  userName={workspace.user.displayName}
                  userUid={workspace.user.uid}
                  posts={workspace.communityPosts}
                  onPublishPost={handlePublishPost}
                  onAddCorrection={workspace.addCommunityCorrection}
                  onSavePhrase={(front, back, lang, unitId) =>
                    workspace.upsertSavedNote(front, back, lang, 'chat', unitId)
                  }
                />
              )}

              {activeTab === 'notebook' && (
                <NotebookReview
                  key={notebookReviewTrigger}
                  uiLang={uiLang}
                  targetLang={workspace.user.targetLang}
                  notes={workspace.user.savedNotes}
                  openReviewTrigger={notebookReviewTrigger}
                  onAddNote={(n) =>
                    workspace.upsertSavedNote(
                      n.front,
                      n.back,
                      n.lang,
                      'custom',
                      undefined,
                      n.transliteration,
                      n.note
                    )
                  }
                  onDeleteNote={workspace.deleteNote}
                  onRateNote={workspace.rateNote}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileStats
                  key={dailyGoalModalTrigger}
                  uiLang={uiLang}
                  user={workspace.user}
                  openDailyGoalTrigger={dailyGoalModalTrigger}
                  onUpdateGoal={handleUpdateGoal}
                  onUpdateDailyGoal={workspace.updateDailyGoal}
                  onSelectLanguageCurriculum={(lang) => {
                    handleUpdateGoal({ targetLang: lang });
                    setActiveTab('learn');
                  }}
                  onResetDemo={handleResetDemo}
                  onExitDemo={handleExitDemo}
                  onOpenAuth={openAuthModal}
                  onSignOut={handleSignOut}
                />
              )}
              </motion.div>
            </Suspense>
          </main>

          <MobileBottomNav
            uiLang={uiLang}
            activeTab={activeTab}
            dueNotesCount={workspace.dueNotesCount}
            showReviewNowBadge={workspace.showReviewNowBadge}
            onNavigateTab={handleNavigateTab}
          />
        </div>
      )}

      <LanguageCompletionCelebration
        celebration={workspace.languageCelebration}
        uiLang={uiLang}
        onDismiss={workspace.dismissCelebration}
      />

      {authModalMounted && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={authModalOpen}
            uiLang={uiLang}
            onClose={() => setAuthModalOpen(false)}
            onSuccessAuth={() => {
              setAuthModalOpen(false);
              setInApp(true);
            }}
            onEnterDemo={handleStartDemo}
          />
        </Suspense>
      )}
    </ErrorBoundary>
  );
}
