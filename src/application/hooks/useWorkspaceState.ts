import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { STORAGE_KEYS } from '../../domain/constants/language';
import {
  calculateDailyGoalProgress,
  calculateStudyStreak,
  createInitialStudyLog,
  getEffectiveStudyLog,
  normalizeDailyGoalMinutes,
  recordStudySession,
} from '../../domain/engine/analyticsEngine';
import {
  didJustCompleteLanguage,
  getLanguageCompletionCounts,
} from '../../domain/engine/celebration';
import {
  detectStreakMilestone,
  detectUnitCompletionMilestone,
  type MilestoneAchievement,
} from '../../domain/engine/milestones';
import {
  calculateNextReview,
  countDueNotes,
  shouldShowReviewBadge,
} from '../../domain/engine/srsEngine';
import type {
  CommunityCorrection,
  CommunityPost,
  DailyGoalMinutes,
  GoalPatch,
  LangCode,
  PeerProfile,
  SavedNote,
  SrsRating,
  UiLang,
  Unit,
  UserState,
  VocabItem,
} from '../../domain/types/language';
import { ALL_UNITS } from '../../infrastructure/data/curriculum';
import {
  DEMO_PEERS,
  INITIAL_COMMUNITY_POSTS,
  createInitialDemoNotes,
} from '../../infrastructure/data/demoCommunityData';
import { appServices } from '../services/appContainer';
import { useNowTick } from './useNowTick';

export interface LanguageCelebrationState {
  lang: LangCode;
  completedCount: number;
  totalCount: number;
  key: number;
}

function loadStoredDailyGoal(): DailyGoalMinutes {
  const raw = appServices.kv.getItem(STORAGE_KEYS.dailyGoal);
  return raw ? normalizeDailyGoalMinutes(Number(raw)) : 20;
}

function createInitialDemoUser(): UserState {
  return {
    uid: 'demo-learner-01',
    displayName: 'Misafir Öğrenci',
    isDemo: true,
    isAuthenticated: false,
    nativeLang: 'tr',
    targetLang: 'de',
    level: 'A1',
    goal: 'daily',
    completedUnits: ['en-u1', 'tr-u1', 'de-u1'],
    quizHistory: [
      {
        unitId: 'en-u1',
        lang: 'en',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-06T16:30:00.000Z',
      },
      {
        unitId: 'tr-u1',
        lang: 'tr',
        score: 5,
        total: 5,
        accuracy: 100,
        completedAt: '2026-11-17T18:15:00.000Z',
      },
      {
        unitId: 'de-u1',
        lang: 'de',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-27T14:00:00.000Z',
      },
    ],
    savedNotes: createInitialDemoNotes(),
    correctionsGiven: 2,
    correctionsReceived: 1,
    studyLog: createInitialStudyLog(),
    dailyGoalMinutes: loadStoredDailyGoal(),
  };
}

function loadLocalUser(): UserState {
  const fallback = createInitialDemoUser();
  const parsed = appServices.kv.getJson<Partial<UserState> | null>(STORAGE_KEYS.userState, null);
  if (!parsed) return fallback;

  return {
    ...fallback,
    ...parsed,
    studyLog: getEffectiveStudyLog(parsed.studyLog),
    dailyGoalMinutes: normalizeDailyGoalMinutes(parsed.dailyGoalMinutes ?? loadStoredDailyGoal()),
    isDemo: true,
    isAuthenticated: false,
  };
}

function loadLocalPosts(): CommunityPost[] {
  const parsed = appServices.kv.getJson<CommunityPost[] | null>(STORAGE_KEYS.communityPosts, null);
  return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_COMMUNITY_POSTS;
}

interface UseWorkspaceStateParams {
  uiLang: UiLang;
  onMilestoneAchieved: (achievement: MilestoneAchievement) => void;
  onAuthenticatedHydrated: () => void;
}

export function useWorkspaceState({
  uiLang,
  onMilestoneAchieved,
  onAuthenticatedHydrated,
}: UseWorkspaceStateParams) {
  const [user, setUser] = useState<UserState>(loadLocalUser);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(loadLocalPosts);
  const [livePeers, setLivePeers] = useState<PeerProfile[]>([]);
  const [languageCelebration, setLanguageCelebration] =
    useState<LanguageCelebrationState | null>(null);

  const nowTick = useNowTick(60_000);

  // Persist user state: immediate for localStorage, debounced for Firestore to prevent write thrashing
  useEffect(() => {
    if (user.isDemo) {
      appServices.kv.setJson(STORAGE_KEYS.userState, user);
      return;
    }

    if (!user.isAuthenticated) return;

    const timer = window.setTimeout(() => {
      void appServices.repository.saveUserProfile(user).catch((err) => {
        console.error('[Workspace] Failed to persist profile:', err);
      });
    }, 600);

    return () => window.clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    appServices.kv.setJson(STORAGE_KEYS.communityPosts, communityPosts);
  }, [communityPosts]);

  // Auth state observer
  useEffect(() => {
    let active = true;
    const unsubscribe = appServices.auth.subscribeAuthState(async (authUser) => {
      if (!authUser) return;

      try {
        const remote = await appServices.repository.loadUserProfile(authUser.uid);
        if (!active) return;

        setUser((prev) => ({
          ...prev,
          uid: authUser.uid,
          displayName:
            remote?.displayName ||
            authUser.displayName ||
            authUser.email?.split('@')[0] ||
            'Learner',
          email: authUser.email || undefined,
          isDemo: false,
          isAuthenticated: true,
          nativeLang: remote?.nativeLang || prev.nativeLang,
          targetLang: remote?.targetLang || prev.targetLang,
          level: remote?.level || prev.level,
          goal: remote?.goal || prev.goal,
          completedUnits: remote?.completedUnits ?? prev.completedUnits,
          quizHistory: remote?.quizHistory ?? prev.quizHistory,
          savedNotes: remote?.savedNotes?.length ? remote.savedNotes : prev.savedNotes,
          correctionsGiven: remote?.correctionsGiven ?? prev.correctionsGiven,
          correctionsReceived: remote?.correctionsReceived ?? prev.correctionsReceived,
        }));
        onAuthenticatedHydrated();
      } catch (err) {
        console.error('[Workspace] Error hydrating authenticated user:', err);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [onAuthenticatedHydrated]);

  // Real-time Firestore subscriptions when authenticated
  useEffect(() => {
    if (!user.isAuthenticated) {
      return;
    }

    const unsubPeers = appServices.repository.subscribePublicPeers(user.uid, (peers) => {
      setLivePeers(peers);
    });

    const unsubPosts = appServices.repository.subscribeCommunityPosts((remotePosts) => {
      if (remotePosts.length === 0) return;
      setCommunityPosts((prev) => {
        const merged = new Map<string, CommunityPost>();
        for (const p of remotePosts) merged.set(p.id, p);
        for (const p of prev) {
          if (!merged.has(p.id)) merged.set(p.id, p);
        }
        return Array.from(merged.values()).sort(
          (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
        );
      });
    });

    return () => {
      unsubPeers();
      unsubPosts();
    };
  }, [user.isAuthenticated, user.uid]);

  const allPeers = useMemo(() => {
    const map = new Map<string, PeerProfile>();
    if (user.isAuthenticated) {
      for (const p of livePeers) map.set(p.uid, p);
    }
    for (const p of DEMO_PEERS) {
      if (!map.has(p.uid)) map.set(p.uid, p);
    }
    return Array.from(map.values());
  }, [livePeers, user.isAuthenticated]);

  const effectiveStudyLog = useMemo(() => getEffectiveStudyLog(user.studyLog), [user.studyLog]);

  const studyStreak = useMemo(
    () => calculateStudyStreak(effectiveStudyLog, uiLang),
    [effectiveStudyLog, uiLang]
  );

  const dailyGoalProgress = useMemo(
    () =>
      calculateDailyGoalProgress(
        effectiveStudyLog,
        normalizeDailyGoalMinutes(user.dailyGoalMinutes)
      ),
    [effectiveStudyLog, user.dailyGoalMinutes]
  );

  const dueNotesCount = useMemo(
    () => countDueNotes(user.savedNotes, nowTick),
    [user.savedNotes, nowTick]
  );

  const showReviewNowBadge = useMemo(
    () => shouldShowReviewBadge(user.savedNotes, nowTick),
    [user.savedNotes, nowTick]
  );

  const dismissCelebration = useCallback(() => {
    setLanguageCelebration(null);
  }, []);

  const updateGoal = useCallback((patch: GoalPatch) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateDailyGoal = useCallback(
    (minutes: DailyGoalMinutes) => {
      const safeMinutes = normalizeDailyGoalMinutes(minutes);
      appServices.kv.setItem(STORAGE_KEYS.dailyGoal, String(safeMinutes));
      setUser((prev) => ({ ...prev, dailyGoalMinutes: safeMinutes }));
      toast.success(
        uiLang === 'tr'
          ? `Günlük çalışma hedefi güncellendi: ${safeMinutes} dk`
          : `Daily study goal updated: ${safeMinutes} min`
      );
    },
    [uiLang]
  );

  const signOutUser = useCallback(async () => {
    await appServices.auth.signOut();
    setUser(createInitialDemoUser());
    toast.info(uiLang === 'tr' ? 'Oturum kapatıldı.' : 'Signed out.');
  }, [uiLang]);

  const resetDemo = useCallback(() => {
    setUser(createInitialDemoUser());
    setCommunityPosts(INITIAL_COMMUNITY_POSTS);
    toast.success(
      uiLang === 'tr'
        ? 'İlerleme verileri başlangıç durumuna sıfırlandı.'
        : 'Progress reset to defaults.'
    );
  }, [uiLang]);

  const upsertSavedNote = useCallback(
    (
      front: string,
      back: string,
      lang: LangCode,
      source: SavedNote['source'],
      unitId?: string,
      transliteration?: string,
      note?: string,
      silent?: boolean
    ) => {
      setUser((prev) => {
        const exists = prev.savedNotes.some(
          (n) => n.lang === lang && n.front.toLowerCase() === front.toLowerCase()
        );
        if (exists) {
          if (!silent) {
            toast.info(
              uiLang === 'tr'
                ? 'Bu ifade zaten notlarında kayıtlı.'
                : 'This phrase is already in your notebook.'
            );
          }
          return prev;
        }

        const nowIso = new Date().toISOString();
        const newNote: SavedNote = {
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          lang,
          unitId,
          source,
          front,
          transliteration,
          back,
          note,
          intervalDays: 1,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewAt: nowIso,
          createdAt: nowIso,
        };

        if (!silent) {
          toast.success(
            uiLang === 'tr' ? 'Notlarım defterine kaydedildi.' : 'Saved to your Notebook.'
          );
        }

        return {
          ...prev,
          savedNotes: [newNote, ...prev.savedNotes],
        };
      });
    },
    [uiLang]
  );

  const saveVocab = useCallback(
    (item: VocabItem, unitId: string) => {
      upsertSavedNote(
        item.phrase,
        item.translation[uiLang],
        user.targetLang,
        'lesson',
        unitId,
        item.transliteration,
        `${item.example} — ${item.exampleTranslation[uiLang]}`
      );
    },
    [uiLang, upsertSavedNote, user.targetLang]
  );

  const saveQuizMistake = useCallback(
    (front: string, back: string, note: string, unitId: string) => {
      upsertSavedNote(front, back, user.targetLang, 'quiz-mistake', unitId, undefined, note, true);
    },
    [upsertSavedNote, user.targetLang]
  );

  const completeQuiz = useCallback(
    (unitId: string, score: number, total: number) => {
      const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
      const unitMeta = ALL_UNITS.find((u) => u.id === unitId);
      const unitLang = unitMeta?.lang ?? user.targetLang;
      const studyMinutes = unitMeta?.estimatedMinutes ?? 12;

      const alreadyDoneNow = user.completedUnits.includes(unitId);
      const nextCompletedSnapshot = alreadyDoneNow
        ? user.completedUnits
        : [...user.completedUnits, unitId];
      const baseLog = getEffectiveStudyLog(user.studyLog);
      const prevStreak = calculateStudyStreak(baseLog, uiLang).currentStreak;
      const nextLogSnapshot = recordStudySession(baseLog, studyMinutes, alreadyDoneNow ? 0 : 1);
      const nextStreak = calculateStudyStreak(nextLogSnapshot, uiLang).currentStreak;

      const milestone = detectUnitCompletionMilestone({
        prevCompletedUnits: user.completedUnits,
        nextCompletedUnits: nextCompletedSnapshot,
        unitLang,
        allUnits: ALL_UNITS,
        prevStreak,
        nextStreak,
      });

      setUser((prev) => {
        const alreadyDone = prev.completedUnits.includes(unitId);
        const completedUnits = alreadyDone
          ? prev.completedUnits
          : [...prev.completedUnits, unitId];
        return {
          ...prev,
          completedUnits,
          studyLog: recordStudySession(
            getEffectiveStudyLog(prev.studyLog),
            studyMinutes,
            alreadyDone ? 0 : 1
          ),
          quizHistory: [
            ...prev.quizHistory,
            {
              unitId,
              lang: unitMeta?.lang ?? prev.targetLang,
              score,
              total,
              accuracy,
              completedAt: new Date().toISOString(),
            },
          ],
        };
      });

      const completedLanguageNow = didJustCompleteLanguage({
        prevCompletedUnits: user.completedUnits,
        nextCompletedUnits: nextCompletedSnapshot,
        lang: unitLang,
        allUnits: ALL_UNITS,
      });

      if (completedLanguageNow) {
        const counts = getLanguageCompletionCounts({
          completedUnits: nextCompletedSnapshot,
          lang: unitLang,
          allUnits: ALL_UNITS,
        });
        setLanguageCelebration({
          lang: unitLang,
          completedCount: counts.completed,
          totalCount: counts.total,
          key: Date.now(),
        });
      }

      if (milestone && !(completedLanguageNow && milestone.kind === 'single-language-complete')) {
        onMilestoneAchieved(milestone);
      } else if (!completedLanguageNow) {
        toast.success(
          uiLang === 'tr'
            ? `Ünite quizi tamamlandı! Başarı: %${accuracy}`
            : `Unit quiz completed! Score: ${accuracy}%`
        );
      }
    },
    [onMilestoneAchieved, uiLang, user.completedUnits, user.studyLog, user.targetLang]
  );

  const completeRapidFire = useCallback(
    (unitId: string, score: number, total: number) => {
      const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
      const unitMeta = ALL_UNITS.find((u) => u.id === unitId);
      const unitLang = unitMeta?.lang ?? user.targetLang;

      const baseLog = getEffectiveStudyLog(user.studyLog);
      const prevStreak = calculateStudyStreak(baseLog, uiLang).currentStreak;
      const nextStreak = calculateStudyStreak(recordStudySession(baseLog, 3, 0), uiLang).currentStreak;
      const streakMilestone = detectStreakMilestone(prevStreak, nextStreak);

      setUser((prev) => ({
        ...prev,
        quizHistory: [
          {
            unitId,
            lang: unitLang,
            score,
            total,
            accuracy,
            completedAt: new Date().toISOString(),
          },
          ...prev.quizHistory,
        ],
        studyLog: recordStudySession(getEffectiveStudyLog(prev.studyLog), 3, 0),
      }));

      if (streakMilestone) {
        onMilestoneAchieved(streakMilestone);
      } else {
        toast.success(
          uiLang === 'tr'
            ? `Hızlı tekrar tamamlandı! Başarı: %${accuracy}`
            : `Rapid-fire recap complete! Score: ${accuracy}%`
        );
      }
    },
    [onMilestoneAchieved, uiLang, user.studyLog, user.targetLang]
  );

  const publishCommunityPost = useCallback(
    async (unit: Unit, body: string) => {
      const localPost: CommunityPost = {
        id: `post-${Date.now()}`,
        authorId: user.uid,
        authorName: user.displayName,
        authorNativeLang: user.nativeLang,
        targetLang: unit.lang,
        unitId: unit.id,
        unitTitle: `${uiLang === 'tr' ? `Ünite ${unit.order}` : `Unit ${unit.order}`} · ${unit.title[uiLang]}`,
        promptText: unit.writingPrompt[uiLang],
        body,
        createdAt: new Date().toISOString(),
        corrections: [],
      };

      if (user.isAuthenticated) {
        try {
          localPost.id = await appServices.repository.publishCommunityPost({
            authorName: localPost.authorName,
            authorNativeLang: localPost.authorNativeLang,
            targetLang: localPost.targetLang,
            unitId: localPost.unitId,
            unitTitle: localPost.unitTitle,
            promptText: localPost.promptText,
            body: localPost.body,
          });
        } catch (err) {
          console.error('[Workspace] Community post fallback to local state:', err);
        }
      }

      setCommunityPosts((prev) => [localPost, ...prev]);
      setUser((prev) => ({
        ...prev,
        studyLog: recordStudySession(getEffectiveStudyLog(prev.studyLog), 4, 0),
      }));

      toast.success(
        uiLang === 'tr'
          ? 'Yazma alıştırman Topluluk Panosunda paylaşıldı.'
          : 'Your writing exercise was published to the Community Feed.'
      );
    },
    [uiLang, user.displayName, user.isAuthenticated, user.nativeLang, user.uid]
  );

  const addCommunityCorrection = useCallback(
    async (
      postId: string,
      corr: Omit<CommunityCorrection, 'id' | 'createdAt' | 'postId' | 'authorId'>
    ) => {
      const newCorr: CommunityCorrection = {
        ...corr,
        id: `corr-${Date.now()}`,
        postId,
        authorId: user.uid,
        createdAt: new Date().toISOString(),
      };

      if (user.isAuthenticated) {
        try {
          await appServices.repository.addCommunityCorrection(postId, corr);
        } catch (err) {
          console.error('[Workspace] Community correction fallback:', err);
        }
      }

      setCommunityPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, corrections: [...p.corrections, newCorr] } : p
        )
      );

      setUser((prev) => ({
        ...prev,
        correctionsGiven: corr.isAi ? prev.correctionsGiven : prev.correctionsGiven + 1,
        correctionsReceived: corr.isAi ? prev.correctionsReceived + 1 : prev.correctionsReceived,
        studyLog: recordStudySession(getEffectiveStudyLog(prev.studyLog), 2, 0),
      }));

      toast.success(
        corr.isAi
          ? uiLang === 'tr'
            ? 'Hızlı dilbilgisi geri bildirimi eklendi.'
            : 'Quick grammar feedback added.'
          : uiLang === 'tr'
            ? 'Topluluk düzeltmen paylaşıldı!'
            : 'Community correction published!'
      );
    },
    [uiLang, user.isAuthenticated, user.uid]
  );

  const deleteNote = useCallback(
    (id: string) => {
      setUser((prev) => ({
        ...prev,
        savedNotes: prev.savedNotes.filter((n) => n.id !== id),
      }));
      toast.info(uiLang === 'tr' ? 'Not defterden kaldırıldı.' : 'Note removed from notebook.');
    },
    [uiLang]
  );

  const rateNote = useCallback((id: string, rating: SrsRating) => {
    setUser((prev) => ({
      ...prev,
      savedNotes: prev.savedNotes.map((n) => {
        if (n.id !== id) return n;
        const next = calculateNextReview(n, rating);
        return { ...n, ...next };
      }),
      studyLog: recordStudySession(getEffectiveStudyLog(prev.studyLog), 1, 0),
    }));
  }, []);

  const recordActivity = useCallback(
    (minutes: number) => {
      const baseLog = getEffectiveStudyLog(user.studyLog);
      const prevStreak = calculateStudyStreak(baseLog, uiLang).currentStreak;
      const nextStreak = calculateStudyStreak(
        recordStudySession(baseLog, minutes, 0),
        uiLang
      ).currentStreak;
      const streakMilestone = detectStreakMilestone(prevStreak, nextStreak);

      setUser((prev) => ({
        ...prev,
        studyLog: recordStudySession(getEffectiveStudyLog(prev.studyLog), minutes, 0),
      }));

      if (streakMilestone) {
        onMilestoneAchieved(streakMilestone);
      }
    },
    [onMilestoneAchieved, uiLang, user.studyLog]
  );

  const incrementCorrectionsGiven = useCallback(() => {
    setUser((prev) => ({ ...prev, correctionsGiven: prev.correctionsGiven + 1 }));
  }, []);

  const incrementCorrectionsReceived = useCallback(() => {
    setUser((prev) => ({ ...prev, correctionsReceived: prev.correctionsReceived + 1 }));
  }, []);

  return {
    user,
    communityPosts,
    allPeers,
    effectiveStudyLog,
    studyStreak,
    dailyGoalProgress,
    dueNotesCount,
    showReviewNowBadge,
    languageCelebration,
    dismissCelebration,
    updateGoal,
    updateDailyGoal,
    signOutUser,
    resetDemo,
    upsertSavedNote,
    saveVocab,
    saveQuizMistake,
    completeQuiz,
    completeRapidFire,
    publishCommunityPost,
    addCommunityCorrection,
    deleteNote,
    rateNote,
    recordActivity,
    incrementCorrectionsGiven,
    incrementCorrectionsReceived,
  };
}
