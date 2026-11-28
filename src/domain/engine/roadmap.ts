import type { LangCode, LearningGoal, QuizAttempt, UiLang, Unit } from '../types/language';
import { getLangDisplayName } from '../constants/language';

export type RoadmapNodeStatus = 'completed' | 'current' | 'upcoming';

export interface RoadmapUnitNode {
  kind: 'unit';
  unit: Unit;
  milestoneTitle: string;
  milestoneSummary: string;
  status: RoadmapNodeStatus;
  bestAccuracy: number | null;
}

export interface RoadmapDestinationNode {
  kind: 'destination';
  goal: LearningGoal;
  title: string;
  summary: string;
  status: 'completed' | 'upcoming';
  remainingUnits: number;
}

export interface GoalRoadmapModel {
  goal: LearningGoal;
  targetLang: LangCode;
  goalTitle: string;
  roadmapHeadline: string;
  completedCount: number;
  totalUnits: number;
  progressPct: number;
  trackProgressRatio: number;
  unitNodes: RoadmapUnitNode[];
  destinationNode: RoadmapDestinationNode;
}

interface GoalCopySet {
  goalName: { tr: string; en: string };
  roadmapTitle: { tr: string; en: string };
  unitMilestones: Array<{
    title: { tr: string; en: string };
    summary: { tr: string; en: string };
  }>;
  destination: {
    title: { tr: string; en: string };
    summary: { tr: string; en: string };
  };
}

const GOAL_ROADMAP_COPY: Record<LearningGoal, GoalCopySet> = {
  travel: {
    goalName: { tr: 'Seyahat Hedefi', en: 'Travel Goal' },
    roadmapTitle: { tr: 'Seyahat Yol Haritası', en: 'Travel Roadmap' },
    unitMilestones: [
      {
        title: { tr: 'Varış & Selamlaşma', en: 'Arrival & Greetings' },
        summary: {
          tr: 'Yerel halkla selamlaşma ve kendini tanıtma',
          en: 'Greet locals and introduce yourself naturally',
        },
      },
      {
        title: { tr: 'Kafe & Restoran', en: 'Cafés & Dining' },
        summary: {
          tr: 'Nazikçe sipariş verme ve hesap isteme',
          en: 'Order coffee, meals, and ask for the bill',
        },
      },
      {
        title: { tr: 'Yön & Şehir Ulaşımı', en: 'Transit & Directions' },
        summary: {
          tr: 'Yön tarifi sorma, ulaşım ve gezi planı',
          en: 'Ask directions, ride transit, and plan outings',
        },
      },
    ],
    destination: {
      title: { tr: 'Seyahate Hazır', en: 'Travel-Ready' },
      summary: {
        tr: 'Gerçek yolculuklarda akıcı ve özgüvenli iletişim',
        en: 'Navigate real trips with practical confidence',
      },
    },
  },
  career: {
    goalName: { tr: 'İş & Kariyer Hedefi', en: 'Business Goal' },
    roadmapTitle: { tr: 'İş İletişimi Yol Haritası', en: 'Business Roadmap' },
    unitMilestones: [
      {
        title: { tr: 'Profesyonel Tanışma', en: 'Work Introductions' },
        summary: {
          tr: 'Resmi hitap, rol tanıtımı ve ilk izlenim',
          en: 'Formal address, workplace greetings & role intro',
        },
      },
      {
        title: { tr: 'İş Yemeği & Talepler', en: 'Hosting & Requests' },
        summary: {
          tr: 'Müşteri ağırlama ve kibar rica kalıpları',
          en: 'Polite hospitality, dining & clear requests',
        },
      },
      {
        title: { tr: 'Toplantı & Lojistik', en: 'Scheduling & Plans' },
        summary: {
          tr: 'Saat, mekan ve ekip planlaması yapma',
          en: 'Coordinate times, venues & team schedules',
        },
      },
    ],
    destination: {
      title: { tr: 'İş İletişimine Hazır', en: 'Business-Ready' },
      summary: {
        tr: 'Toplantı ve iş seyahatlerinde net iletişim',
        en: 'Handle meetings and workplace chats smoothly',
      },
    },
  },
  daily: {
    goalName: { tr: 'Günlük Konuşma Hedefi', en: 'Everyday Goal' },
    roadmapTitle: { tr: 'Günlük Konuşma Yol Haritası', en: 'Everyday Roadmap' },
    unitMilestones: [
      {
        title: { tr: 'İlk Sohbetler', en: 'First Conversations' },
        summary: {
          tr: 'Doğal selamlaşma ve günlük tanışma ifadeleri',
          en: 'Natural greetings and friendly introductions',
        },
      },
      {
        title: { tr: 'Sosyal Mekanlar', en: 'Social Outings' },
        summary: {
          tr: 'Kafe ve restoranlarda akıcı diyaloglar',
          en: 'Relaxed exchanges at cafés and restaurants',
        },
      },
      {
        title: { tr: 'Buluşma & Rotalar', en: 'Making Plans' },
        summary: {
          tr: 'Hafta sonu planı ve şehir içi iletişim',
          en: 'Set up meetups and talk through city plans',
        },
      },
    ],
    destination: {
      title: { tr: 'Günlük Akıcılık', en: 'Everyday Confidence' },
      summary: {
        tr: 'Günlük hayatta rahatça sohbet başlatma',
        en: 'Start and sustain everyday conversations easily',
      },
    },
  },
  academic: {
    goalName: { tr: 'Sınav & Akademik Hedef', en: 'Academic Goal' },
    roadmapTitle: { tr: 'Akademik Dilbilgisi Yol Haritası', en: 'Academic Roadmap' },
    unitMilestones: [
      {
        title: { tr: 'Temel Dizilim', en: 'Core Syntax' },
        summary: {
          tr: 'Fiil konumu ve yapısal cümle doğruluğu',
          en: 'Accurate verb placement and clause structure',
        },
      },
      {
        title: { tr: 'Hal & Kibarlık Yapısı', en: 'Cases & Register' },
        summary: {
          tr: 'Artikel, nesne çekimi ve kip kullanımı',
          en: 'Precision with articles, cases, and polite forms',
        },
      },
      {
        title: { tr: 'Zaman & Edatlar', en: 'Time & Prepositions' },
        summary: {
          tr: 'Zaman ifadeleri ve yönelme edatları',
          en: 'Structured time markers and spatial prepositions',
        },
      },
    ],
    destination: {
      title: { tr: 'Yapısal Hakimiyet', en: 'Exam-Ready Precision' },
      summary: {
        tr: 'Seviye sınavları için sağlam dilbilgisi temeli',
        en: 'Solid structural foundation for exams and essays',
      },
    },
  },
};

export function buildGoalRoadmap(params: {
  targetLang: LangCode;
  goal: LearningGoal;
  units: Unit[];
  completedUnits: string[];
  quizHistory: QuizAttempt[];
  uiLang: UiLang;
}): GoalRoadmapModel {
  const { targetLang, goal, units, completedUnits, quizHistory, uiLang } = params;
  const completedSet = new Set(completedUnits);
  const copySet = GOAL_ROADMAP_COPY[goal] ?? GOAL_ROADMAP_COPY.daily;

  const sortedUnits = [...units].sort((a, b) => a.order - b.order);
  const firstIncompleteIdx = sortedUnits.findIndex((u) => !completedSet.has(u.id));

  const unitNodes: RoadmapUnitNode[] = sortedUnits.map((unit, idx) => {
    const isCompleted = completedSet.has(unit.id);
    const status: RoadmapNodeStatus = isCompleted
      ? 'completed'
      : idx === firstIncompleteIdx
        ? 'current'
        : 'upcoming';

    const attempts = quizHistory.filter((q) => q.unitId === unit.id);
    const bestAccuracy =
      attempts.length > 0 ? Math.max(...attempts.map((a) => a.accuracy)) : null;

    const milestoneCopy = copySet.unitMilestones[idx];

    return {
      kind: 'unit',
      unit,
      milestoneTitle: milestoneCopy ? milestoneCopy.title[uiLang] : unit.title[uiLang],
      milestoneSummary: milestoneCopy ? milestoneCopy.summary[uiLang] : unit.subtitle[uiLang],
      status,
      bestAccuracy,
    };
  });

  const totalUnits = sortedUnits.length;
  const completedCount = unitNodes.filter((n) => n.status === 'completed').length;
  const remainingUnits = Math.max(0, totalUnits - completedCount);
  const progressPct = totalUnits > 0 ? Math.round((completedCount / totalUnits) * 100) : 0;
  const trackProgressRatio = totalUnits > 0 ? Math.min(1, completedCount / totalUnits) : 0;

  const destinationNode: RoadmapDestinationNode = {
    kind: 'destination',
    goal,
    title: copySet.destination.title[uiLang],
    summary: copySet.destination.summary[uiLang],
    status: remainingUnits === 0 && totalUnits > 0 ? 'completed' : 'upcoming',
    remainingUnits,
  };

  return {
    goal,
    targetLang,
    goalTitle: copySet.goalName[uiLang],
    roadmapHeadline: `${getLangDisplayName(targetLang, uiLang)} ${copySet.roadmapTitle[uiLang]}`,
    completedCount,
    totalUnits,
    progressPct,
    trackProgressRatio,
    unitNodes,
    destinationNode,
  };
}
