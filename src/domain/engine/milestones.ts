import type { LangCode, UiLang, Unit } from '../types/language';
import { getLangDisplayName } from '../constants/language';

export type MilestoneKind =
  | 'single-language-five'
  | 'single-language-milestone'
  | 'single-language-complete'
  | 'overall-all-complete'
  | 'overall-ten-units'
  | 'overall-five-units'
  | 'streak-milestone';

export interface MilestoneAchievement {
  kind: MilestoneKind;
  lang?: LangCode;
  count: number;
  total?: number;
}

export interface MilestoneCopy {
  eyebrow: string;
  title: string;
  description: string;
  metricBadge: string;
  actionLabel: string;
}

export const SINGLE_LANGUAGE_MILESTONE_THRESHOLDS = [5, 10] as const;
export const OVERALL_UNIT_MILESTONE_THRESHOLDS = [5, 10] as const;
export const STREAK_MILESTONE_THRESHOLDS = [7, 14, 30] as const;

export function countCompletedUnitsInLanguage(
  completedUnits: string[],
  lang: LangCode,
  allUnits: Unit[]
): number {
  const unitLangMap = new Map<string, LangCode>();
  for (const unit of allUnits) {
    unitLangMap.set(unit.id, unit.lang);
  }

  const seen = new Set<string>();
  let count = 0;
  const prefix = `${lang}-`;

  for (const id of completedUnits) {
    if (seen.has(id)) continue;
    seen.add(id);
    const knownLang = unitLangMap.get(id);
    if (knownLang === lang || (!knownLang && id.startsWith(prefix))) {
      count += 1;
    }
  }

  return count;
}

export interface DetectUnitMilestoneParams {
  prevCompletedUnits: string[];
  nextCompletedUnits: string[];
  unitLang: LangCode;
  allUnits: Unit[];
  prevStreak?: number;
  nextStreak?: number;
}

export function detectUnitCompletionMilestone({
  prevCompletedUnits,
  nextCompletedUnits,
  unitLang,
  allUnits,
  prevStreak = 0,
  nextStreak = 0,
}: DetectUnitMilestoneParams): MilestoneAchievement | null {
  const prevUnique = new Set(prevCompletedUnits);
  const nextUnique = new Set(nextCompletedUnits);

  if (nextUnique.size > prevUnique.size) {
    const prevLangCount = countCompletedUnitsInLanguage(prevCompletedUnits, unitLang, allUnits);
    const nextLangCount = countCompletedUnitsInLanguage(nextCompletedUnits, unitLang, allUnits);
    const totalLangUnits = allUnits.filter((u) => u.lang === unitLang).length;

    for (const threshold of [...SINGLE_LANGUAGE_MILESTONE_THRESHOLDS].reverse()) {
      if (prevLangCount < threshold && nextLangCount >= threshold) {
        return {
          kind: threshold === 5 ? 'single-language-five' : 'single-language-milestone',
          lang: unitLang,
          count: threshold,
          total: totalLangUnits >= threshold ? totalLangUnits : undefined,
        };
      }
    }

    const totalAllUnits = allUnits.length;
    if (
      totalAllUnits > 0 &&
      prevUnique.size < totalAllUnits &&
      nextUnique.size >= totalAllUnits
    ) {
      return {
        kind: 'overall-all-complete',
        count: nextUnique.size,
        total: totalAllUnits,
      };
    }

    if (
      totalLangUnits > 0 &&
      prevLangCount < totalLangUnits &&
      nextLangCount >= totalLangUnits
    ) {
      return {
        kind: 'single-language-complete',
        lang: unitLang,
        count: nextLangCount,
        total: totalLangUnits,
      };
    }

    for (const threshold of [...OVERALL_UNIT_MILESTONE_THRESHOLDS].reverse()) {
      if (prevUnique.size < threshold && nextUnique.size >= threshold) {
        return {
          kind: threshold === 10 ? 'overall-ten-units' : 'overall-five-units',
          count: threshold,
          total: totalAllUnits,
        };
      }
    }
  }

  return detectStreakMilestone(prevStreak, nextStreak);
}

export function detectStreakMilestone(
  prevStreak: number,
  nextStreak: number
): MilestoneAchievement | null {
  if (nextStreak <= prevStreak) return null;
  for (const threshold of [...STREAK_MILESTONE_THRESHOLDS].reverse()) {
    if (prevStreak < threshold && nextStreak >= threshold) {
      return {
        kind: 'streak-milestone',
        count: threshold,
      };
    }
  }
  return null;
}

export function formatMilestoneCopy(
  achievement: MilestoneAchievement,
  uiLang: UiLang
): MilestoneCopy {
  const langName = achievement.lang ? getLangDisplayName(achievement.lang, uiLang) : '';
  const eyebrow = uiLang === 'tr' ? 'Kilometre Taşı' : 'Milestone Reached';
  const actionLabel = uiLang === 'tr' ? 'İlerlemeyi Gör' : 'View Progress';

  switch (achievement.kind) {
    case 'single-language-five':
      return {
        eyebrow,
        title:
          uiLang === 'tr'
            ? `Tebrikler! ${langName} dilinde 5 ünite tamamladın`
            : `Congratulations! 5 ${langName} units completed`,
        description:
          uiLang === 'tr'
            ? 'Düzenli çalışman meyvesini veriyor. Bu ivmeyi pratik odalarında konuşarak sürdür!'
            : 'Your steady rhythm is paying off. Carry this momentum into a practice room!',
        metricBadge: uiLang === 'tr' ? `5 ünite · ${langName}` : `5 units · ${langName}`,
        actionLabel,
      };

    case 'single-language-milestone':
      return {
        eyebrow,
        title:
          uiLang === 'tr'
            ? `Tebrikler! ${langName} dilinde ${achievement.count} üniteye ulaştın`
            : `Congratulations! ${achievement.count} ${langName} units completed`,
        description:
          uiLang === 'tr'
            ? 'Olağanüstü bir istikrar! Yeni kalıpları günlük diyaloglarda kullanmaya devam et.'
            : 'Outstanding consistency! Keep using your new expressions in real dialogues.',
        metricBadge:
          uiLang === 'tr'
            ? `${achievement.count} ünite · ${langName}`
            : `${achievement.count} units · ${langName}`,
        actionLabel,
      };

    case 'single-language-complete':
      return {
        eyebrow,
        title:
          uiLang === 'tr'
            ? `Tebrikler! Tüm ${langName} ünitelerini tamamladın`
            : `Congratulations! All ${langName} units completed`,
        description:
          uiLang === 'tr'
            ? `${langName} müfredatında sağlam bir temel kurdun. Pratik odalarında konuşarak akıcılığını pekiştir!`
            : `You have built a strong foundation in ${langName}. Keep sharpening your fluency in practice rooms!`,
        metricBadge:
          uiLang === 'tr'
            ? `${achievement.count}/${achievement.total ?? achievement.count} ünite · ${langName}`
            : `${achievement.count}/${achievement.total ?? achievement.count} units · ${langName}`,
        actionLabel,
      };

    case 'overall-all-complete':
      return {
        eyebrow,
        title:
          uiLang === 'tr'
            ? 'Tebrikler! Tüm müfredatı tamamladın'
            : 'Congratulations! Full curriculum completed',
        description:
          uiLang === 'tr'
            ? 'Dört dildeki tüm üniteleri bitirdin. Topluluk yazıları ve akıllı tekrarla ritmini koru!'
            : 'You finished every unit across all four languages. Stay sharp with community writing and review!',
        metricBadge:
          uiLang === 'tr'
            ? `${achievement.count}/${achievement.total ?? achievement.count} ünite`
            : `${achievement.count}/${achievement.total ?? achievement.count} units`,
        actionLabel,
      };

    case 'overall-ten-units':
      return {
        eyebrow,
        title:
          uiLang === 'tr'
            ? 'Tebrikler! Toplam 10 ünite tamamladın'
            : 'Congratulations! 10 units completed overall',
        description:
          uiLang === 'tr'
            ? 'Diller arası harika bir öğrenme disiplini yakaladın — ritmini koru!'
            : 'Impressive consistency across your languages — keep the momentum going!',
        metricBadge: uiLang === 'tr' ? '10 ünite' : '10 units',
        actionLabel,
      };

    case 'overall-five-units':
      return {
        eyebrow,
        title:
          uiLang === 'tr'
            ? 'Tebrikler! Toplam 5 ünite tamamladın'
            : 'Congratulations! 5 units completed overall',
        description:
          uiLang === 'tr'
            ? 'Önemli bir eşiği geçtin! Düzenli pratikle akıcılığa her gün biraz daha yaklaşıyorsun.'
            : 'You passed an important milestone! Consistent practice brings lasting fluency closer every day.',
        metricBadge: uiLang === 'tr' ? '5 ünite' : '5 units',
        actionLabel,
      };

    case 'streak-milestone':
      return {
        eyebrow,
        title:
          uiLang === 'tr'
            ? `Tebrikler! ${achievement.count} günlük çalışma serisi`
            : `Congratulations! ${achievement.count}-day study streak`,
        description:
          uiLang === 'tr'
            ? 'Her gün ayırdığın kısa zaman kalıcı öğrenmenin en güçlü anahtarı — aynen devam!'
            : 'Showing up each day is the strongest driver of fluency — keep your streak alive!',
        metricBadge:
          uiLang === 'tr' ? `${achievement.count} gün seri` : `${achievement.count}-day streak`,
        actionLabel,
      };
  }
}

export interface NextLanguageMilestone {
  title: string;
  subtitle: string;
  currentCount: number;
  targetCount: number;
  remainingUnits: number;
  progressPct: number;
  isLanguageComplete: boolean;
  nextUnit: Unit | null;
}

export function computeNextLanguageMilestone(params: {
  targetLang: LangCode;
  completedUnits: string[];
  allUnits: Unit[];
  uiLang: UiLang;
}): NextLanguageMilestone {
  const { targetLang, completedUnits, allUnits, uiLang } = params;
  const langUnits = allUnits
    .filter((u) => u.lang === targetLang)
    .sort((a, b) => a.order - b.order);
  const totalLangUnits = langUnits.length;
  const completedInLang = countCompletedUnitsInLanguage(completedUnits, targetLang, allUnits);
  const langName = getLangDisplayName(targetLang, uiLang);
  const nextUnit = langUnits.find((u) => !completedUnits.includes(u.id)) ?? null;

  if (totalLangUnits > 0 && completedInLang >= totalLangUnits) {
    const totalDoneOverall = new Set(completedUnits).size;
    return {
      title:
        uiLang === 'tr'
          ? `Tüm ${langName} üniteleri tamamlandı`
          : `All ${langName} units completed`,
      subtitle:
        uiLang === 'tr'
          ? `Genel ilerleme: ${totalDoneOverall}/${allUnits.length} ünite · Pratik odalarıyla pekiştir`
          : `Overall progress: ${totalDoneOverall}/${allUnits.length} units · Sharpen in practice rooms`,
      currentCount: totalLangUnits,
      targetCount: totalLangUnits,
      remainingUnits: 0,
      progressPct: 100,
      isLanguageComplete: true,
      nextUnit: null,
    };
  }

  const targetCount =
    totalLangUnits >= 5 && completedInLang < 5
      ? 5
      : totalLangUnits >= 10 && completedInLang < 10
        ? 10
        : totalLangUnits;

  const remainingUnits = Math.max(0, targetCount - completedInLang);
  const progressPct =
    targetCount > 0 ? Math.min(100, Math.round((completedInLang / targetCount) * 100)) : 0;

  const title =
    targetCount === 5
      ? uiLang === 'tr'
        ? `${langName} dilinde 5 ünite hedefi`
        : `Reach 5 ${langName} units`
      : targetCount === 10
        ? uiLang === 'tr'
          ? `${langName} dilinde 10 ünite hedefi`
          : `Reach 10 ${langName} units`
        : uiLang === 'tr'
          ? `${langName} müfredatını tamamla`
          : `Complete all ${langName} units`;

  const subtitle = nextUnit
    ? uiLang === 'tr'
      ? `Sıradaki: Ünite 0${nextUnit.order} · ${nextUnit.title.tr}`
      : `Up next: Unit 0${nextUnit.order} · ${nextUnit.title.en}`
    : uiLang === 'tr'
      ? `${remainingUnits} ünite kaldı`
      : `${remainingUnits} units to go`;

  return {
    title,
    subtitle,
    currentCount: completedInLang,
    targetCount,
    remainingUnits,
    progressPct,
    isLanguageComplete: false,
    nextUnit,
  };
}
