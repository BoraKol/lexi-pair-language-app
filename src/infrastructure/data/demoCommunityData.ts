import type { CommunityPost, LangCode, PeerProfile, SavedNote } from '../../domain/types/language';
import studioHeroImg from '../../assets/images/studio-hero.jpg';
import peerLukasImg from '../../assets/images/peer-lukas.jpg';
import peerAnyaImg from '../../assets/images/peer-anya.jpg';
import peerEmmaImg from '../../assets/images/peer-emma.jpg';
import peerCanImg from '../../assets/images/peer-can.jpg';

export const HERO_STUDIO_IMAGE = studioHeroImg;

export const AI_PARTNERS_BY_LANG: Record<LangCode, PeerProfile> = {
  de: {
    uid: 'ai-lukas-de',
    displayName: 'Lukas',
    city: 'Berlin',
    avatarUrl: peerLukasImg,
    initials: 'LB',
    nativeLang: 'de',
    targetLang: 'tr',
    level: 'A2',
    goal: 'daily',
    bio: {
      tr: 'Berlin’de mimarlık okuyor. Ünite görevlerine sadık kalarak doğal günlük Almanca pratiği yapar.',
      en: 'Architecture student in Berlin. Practices everyday German strictly aligned to your active unit mission.',
    },
    activeUnitId: 'de-u2',
    isAiPersona: true,
    onlineLabel: { tr: 'Anında hazır · AI Partner', en: 'Instant · AI Partner' },
  },
  ru: {
    uid: 'ai-anya-ru',
    displayName: 'Anya',
    city: 'St. Petersburg',
    avatarUrl: peerAnyaImg,
    initials: 'AS',
    nativeLang: 'ru',
    targetLang: 'tr',
    level: 'A1',
    goal: 'daily',
    bio: {
      tr: 'St. Petersburg’da kitap editörü. Her Rusça mesajında okunuş (transliterasyon) desteği verir.',
      en: 'Book editor in St. Petersburg. Includes Latin transliteration guidance alongside natural Russian replies.',
    },
    activeUnitId: 'ru-u1',
    isAiPersona: true,
    onlineLabel: { tr: 'Anında hazır · AI Partner', en: 'Instant · AI Partner' },
  },
  en: {
    uid: 'ai-emma-en',
    displayName: 'Emma',
    city: 'London',
    avatarUrl: peerEmmaImg,
    initials: 'EL',
    nativeLang: 'en',
    targetLang: 'de',
    level: 'A2',
    goal: 'career',
    bio: {
      tr: 'Londra’da kültür dergisi yazarı. Nazik İngilizce ifadeler ve net cümle yapısı üzerine odaklanır.',
      en: 'Editorial writer in London. Focuses on natural polite requests, clarity, and everyday fluency.',
    },
    activeUnitId: 'en-u2',
    isAiPersona: true,
    onlineLabel: { tr: 'Anında hazır · AI Partner', en: 'Instant · AI Partner' },
  },
  tr: {
    uid: 'ai-can-tr',
    displayName: 'Can',
    city: 'İstanbul',
    avatarUrl: peerCanImg,
    initials: 'Cİ',
    nativeLang: 'tr',
    targetLang: 'de',
    level: 'A2',
    goal: 'travel',
    bio: {
      tr: 'Karaköy’de kahve kavurucusu. Ünlü uyumu ve gerçek İstanbul diyaloglarıyla Türkçe pratiği yaptırır.',
      en: 'Coffee roaster in Karaköy. Helps you practice natural Istanbul dialogues and Turkish vowel harmony.',
    },
    activeUnitId: 'tr-u2',
    isAiPersona: true,
    onlineLabel: { tr: 'Anında hazır · AI Partner', en: 'Instant · AI Partner' },
  },
};

export const DEMO_PEERS: PeerProfile[] = [
  AI_PARTNERS_BY_LANG.de,
  AI_PARTNERS_BY_LANG.ru,
  AI_PARTNERS_BY_LANG.en,
  AI_PARTNERS_BY_LANG.tr,
  {
    uid: 'peer-deniz-tr-de',
    displayName: 'Deniz K.',
    city: 'İzmir',
    initials: 'DK',
    nativeLang: 'tr',
    targetLang: 'de',
    level: 'A1',
    goal: 'career',
    bio: {
      tr: 'Endüstri mühendisi. Almanya’da yüksek lisans için A1–A2 Almanca ünitelerini çalışıyor.',
      en: 'Industrial engineer working through A1–A2 German units for graduate applications.',
    },
    activeUnitId: 'de-u1',
    isRealUser: false,
    onlineLabel: { tr: 'Aynı hedef · Almanca A1', en: 'Same goal · German A1' },
  },
  {
    uid: 'peer-anna-ru-tr',
    displayName: 'Anna M.',
    city: 'Kazan',
    initials: 'AM',
    nativeLang: 'ru',
    targetLang: 'tr',
    level: 'A2',
    goal: 'daily',
    bio: {
      tr: 'Ana dili Rusça, Türkçe öğreniyor. Karşılıklı günlük sohbet ve düzeltme değişimi arıyor.',
      en: 'Native Russian speaker learning Turkish. Looking for structured daily correction exchanges.',
    },
    activeUnitId: 'tr-u2',
    isRealUser: false,
    onlineLabel: { tr: 'Karşılıklı değişim · RU ↔ TR', en: 'Language exchange · RU ↔ TR' },
  },
  {
    uid: 'peer-thomas-de-en',
    displayName: 'Thomas H.',
    city: 'Münih',
    initials: 'TH',
    nativeLang: 'de',
    targetLang: 'en',
    level: 'B1',
    goal: 'career',
    bio: {
      tr: 'Ürün yöneticisi. İngilizce iş sunumları çalışıyor, Almanca öğrenenlere seve seve düzeltme veriyor.',
      en: 'Product manager practicing business English and happy to correct German learners.',
    },
    activeUnitId: 'en-u3',
    isRealUser: false,
    onlineLabel: { tr: 'Karşılıklı değişim · DE ↔ EN', en: 'Language exchange · DE ↔ EN' },
  },
  {
    uid: 'peer-leyla-tr-ru',
    displayName: 'Leyla S.',
    city: 'Ankara',
    initials: 'LS',
    nativeLang: 'tr',
    targetLang: 'ru',
    level: 'A1',
    goal: 'travel',
    bio: {
      tr: 'Kiril alfabesini yeni çözdü; seyahat ve kafe diyalogları için Rusça pratik partneri arıyor.',
      en: 'Just learned Cyrillic and looking for structured travel and café dialogues in Russian.',
    },
    activeUnitId: 'ru-u2',
    isRealUser: false,
    onlineLabel: { tr: 'Aynı hedef · Rusça A1', en: 'Same goal · Russian A1' },
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-de-1',
    authorId: 'peer-deniz-tr-de',
    authorName: 'Deniz K.',
    authorNativeLang: 'tr',
    targetLang: 'de',
    unitId: 'de-u2',
    unitTitle: 'Ünite 2 · Kafe & Akkusativ Sipariş',
    promptText: 'Bir Berlin kafesinde içecek sipariş et ve kartla ödeyip ödeyemeyeceğini sor.',
    body: 'Guten Morgen! Ich möchte der Kaffee mit Milch und ein Brötchen, bitte. Kann ich mit Karte zahlen?',
    createdAt: '2026-11-28T06:10:00.000Z',
    corrections: [
      {
        id: 'corr-de-1',
        postId: 'post-de-1',
        authorId: 'ai-lukas-de',
        authorName: 'Lukas',
        authorNativeLang: 'de',
        originalText:
          'Guten Morgen! Ich möchte der Kaffee mit Milch und ein Brötchen, bitte. Kann ich mit Karte zahlen?',
        correctedText:
          'Guten Morgen! Ich möchte einen Kaffee mit Milch und ein Brötchen, bitte. Kann ich mit Karte zahlen?',
        explanation:
          '"der Kaffee" eril bir isimdir; "Ich möchte" fiilinden sonra Akkusativ aldığı için "einen Kaffee" olur. Geri kalanı harika!',
        isAi: false,
        createdAt: '2026-11-28T06:22:00.000Z',
      },
    ],
  },
  {
    id: 'post-ru-1',
    authorId: 'peer-leyla-tr-ru',
    authorName: 'Leyla S.',
    authorNativeLang: 'tr',
    targetLang: 'ru',
    unitId: 'ru-u2',
    unitTitle: 'Ünite 2 · Rusça Kafe & Belirtme Hâli',
    promptText: 'Rusça bir kafede kahve ve su sipariş et.',
    body: 'Здравствуйте! Можно мне чашка кофе и вода, пожалуйста? Спасибо большое!',
    createdAt: '2026-11-28T05:30:00.000Z',
    corrections: [
      {
        id: 'corr-ru-1',
        postId: 'post-ru-1',
        authorId: 'ai-anya-ru',
        authorName: 'Anya',
        authorNativeLang: 'ru',
        originalText: 'Здравствуйте! Можно мне чашка кофе и вода, пожалуйста? Спасибо большое!',
        correctedText: 'Здравствуйте! Можно мне чашку кофе и воду, пожалуйста? Спасибо большое!',
        explanation:
          'Dişil isimler (-а) belirtme hâlinde -у olur: чашка → чашку (chashku), вода → воду (vodu). Çok kibar bir sipariş!',
        isAi: false,
        createdAt: '2026-11-28T05:45:00.000Z',
      },
    ],
  },
  {
    id: 'post-tr-1',
    authorId: 'peer-anna-ru-tr',
    authorName: 'Anna M.',
    authorNativeLang: 'ru',
    targetLang: 'tr',
    unitId: 'tr-u2',
    unitTitle: 'Ünite 2 · Kafe & Nazik İstekler',
    promptText: 'İstanbul’daki bir kafede kahve sipariş et ve kartla ödemeyi sor.',
    body: 'Merhaba! Orta şekerli bir Türk kahve alabilir miyim, lütfen? Kart ile ödeyebilir miyim?',
    createdAt: '2026-11-28T04:50:00.000Z',
    corrections: [
      {
        id: 'corr-tr-1',
        postId: 'post-tr-1',
        authorId: 'ai-can-tr',
        authorName: 'Can',
        authorNativeLang: 'tr',
        originalText:
          'Merhaba! Orta şekerli bir Türk kahve alabilir miyim, lütfen? Kart ile ödeyebilir miyim?',
        correctedText:
          'Merhaba! Orta şekerli bir Türk kahvesi alabilir miyim, lütfen? Kartla ödeyebilir miyim?',
        explanation:
          'Belirtisiz isim tamlamasında "Türk kahvesi" (-si eki) kullanılır; konuşmada "Kartla" daha akıcıdır.',
        isAi: false,
        createdAt: '2026-11-28T05:05:00.000Z',
      },
    ],
  },
  {
    id: 'post-en-1',
    authorId: 'peer-thomas-de-en',
    authorName: 'Thomas H.',
    authorNativeLang: 'de',
    targetLang: 'en',
    unitId: 'en-u3',
    unitTitle: 'Ünite 3 · Şehirde Yön & Plan Yapma',
    promptText: 'Hafta sonu buluşması için gün, saat ve kısa yol tarifi yaz.',
    body: 'Are you free this weekend? Shall we meet at Saturday in 3 PM near the museum?',
    createdAt: '2026-11-28T03:40:00.000Z',
    corrections: [
      {
        id: 'corr-en-1',
        postId: 'post-en-1',
        authorId: 'ai-emma-en',
        authorName: 'Emma',
        authorNativeLang: 'en',
        originalText:
          'Are you free this weekend? Shall we meet at Saturday in 3 PM near the museum?',
        correctedText:
          'Are you free this weekend? Shall we meet on Saturday at 3 PM near the museum?',
        explanation: 'Günler için "on" (on Saturday), saatler için "at" (at 3 PM) kullanılır.',
        isAi: false,
        createdAt: '2026-11-28T04:00:00.000Z',
      },
    ],
  },
  {
    id: 'post-de-2',
    authorId: 'peer-deniz-tr-de',
    authorName: 'Deniz K.',
    authorNativeLang: 'tr',
    targetLang: 'de',
    unitId: 'de-u1',
    unitTitle: 'Ünite 1 · Tanışma & V2 Kuralı',
    promptText: 'Kendini 2–3 cümleyle Almanca tanıt.',
    body: 'Hallo! Ich heiße Deniz und ich komme aus İzmir. Heute ich lerne Deutsch für mein Studium.',
    createdAt: '2026-11-27T20:15:00.000Z',
    corrections: [],
  },
  {
    id: 'post-ru-2',
    authorId: 'peer-leyla-tr-ru',
    authorName: 'Leyla S.',
    authorNativeLang: 'tr',
    targetLang: 'ru',
    unitId: 'ru-u1',
    unitTitle: 'Ünite 1 · Kiril & Tanışma',
    promptText: 'Kendini Rusça 2–3 cümleyle tanıt.',
    body: 'Привет! Меня зовут Лейла. Я из Анкары и я изучаю русский язык каждый день.',
    createdAt: '2026-11-27T18:00:00.000Z',
    corrections: [],
  },
];

export function createInitialDemoNotes(nowMs: number = Date.now()): SavedNote[] {
  return [
    {
      id: 'note-seed-1',
      lang: 'de',
      unitId: 'de-u2',
      source: 'lesson',
      front: 'Ich möchte einen Kaffee, bitte.',
      transliteration: 'ih möh-te ay-nen ka-fe bi-te',
      back: 'Bir kahve istiyorum, lütfen.',
      note: 'der Kaffee → Akkusativ hâlinde "einen Kaffee" olur.',
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: new Date(nowMs - 3600_000).toISOString(),
      createdAt: new Date(nowMs - 86400_000).toISOString(),
    },
    {
      id: 'note-seed-2',
      lang: 'ru',
      unitId: 'ru-u1',
      source: 'lesson',
      front: 'Очень приятно познакомиться!',
      transliteration: 'Ochen priyatno poznakomitsya!',
      back: 'Tanıştığımıza çok memnun oldum!',
      note: 'İlk tanışmalarda "Очень приятно" kısa hâli de çok yaygındır.',
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: new Date(nowMs - 1800_000).toISOString(),
      createdAt: new Date(nowMs - 43200_000).toISOString(),
    },
    {
      id: 'note-seed-3',
      lang: 'en',
      unitId: 'en-u2',
      source: 'chat',
      front: 'Could we get the bill when you have a moment?',
      transliteration: '/kʊd wiː ɡet ðə bɪl/',
      back: 'Müsait olduğunuzda hesabı alabilir miyiz?',
      note: 'Londra kafelerinde "Give me the bill" yerine çok daha doğal.',
      intervalDays: 2,
      easeFactor: 2.6,
      repetitions: 1,
      nextReviewAt: new Date(nowMs + 86400_000).toISOString(),
      createdAt: new Date(nowMs - 172800_000).toISOString(),
    },
    {
      id: 'note-seed-4',
      lang: 'tr',
      unitId: 'tr-u2',
      source: 'lesson',
      front: 'Elinize sağlık',
      transliteration: 'e-li-ni-ze sağ-lık',
      back: 'Compliments to the chef / barista',
      note: 'Kahve veya yemek ikramı sonrasında mutlaka kullanılır.',
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: new Date(nowMs - 600_000).toISOString(),
      createdAt: new Date(nowMs - 7200_000).toISOString(),
    },
  ];
}

export const LANDING_CORRECTION_SAMPLES: Record<
  LangCode,
  {
    unitLabel: { tr: string; en: string };
    partnerName: string;
    partnerRole: { tr: string; en: string };
    original: string;
    corrected: string;
    transliteration?: string;
    note: { tr: string; en: string };
  }
> = {
  de: {
    unitLabel: { tr: 'Ünite 2 · Kafe & Akkusativ', en: 'Unit 2 · Café & Accusative' },
    partnerName: 'Lukas · Berlin',
    partnerRole: { tr: 'Ana Dili: Almanca', en: 'Native: German' },
    original: 'Ich möchte der Kaffee mit Hafermilch, bitte.',
    corrected: 'Ich möchte einen Kaffee mit Hafermilch, bitte.',
    note: {
      tr: '"der Kaffee" eril olduğundan "Ich möchte" sonrası Akkusativ (einen) alır.',
      en: '"der Kaffee" is masculine and shifts to Accusative ("einen") after "Ich möchte".',
    },
  },
  ru: {
    unitLabel: { tr: 'Ünite 2 · Rusça Kafe Siparişi', en: 'Unit 2 · Russian Café Order' },
    partnerName: 'Anya · St. Petersburg',
    partnerRole: { tr: 'Ana Dili: Rusça', en: 'Native: Russian' },
    original: 'Можно мне чашка кофе и вода, пожалуйста?',
    corrected: 'Можно мне чашку кофе и воду, пожалуйста?',
    transliteration: 'Mozhno mne chashku kofe i vodu, pozhaluysta?',
    note: {
      tr: 'Dişil isimler (-а) belirtme hâlinde "-у" olur: чашка → чашку, вода → воду.',
      en: 'Feminine nouns ending in -а shift to -у in the Accusative: чашка → чашку, вода → воду.',
    },
  },
  en: {
    unitLabel: { tr: 'Ünite 3 · Şehirde Plan Yapma', en: 'Unit 3 · Making City Plans' },
    partnerName: 'Emma · London',
    partnerRole: { tr: 'Ana Dili: İngilizce', en: 'Native: English' },
    original: 'Shall we meet at Saturday in 3 PM near the station?',
    corrected: 'Shall we meet on Saturday at 3 PM near the station?',
    note: {
      tr: 'Günlerle "on" (on Saturday), saatlerle "at" (at 3 PM) kullanılır.',
      en: 'Use "on" with days of the week and "at" with exact clock times.',
    },
  },
  tr: {
    unitLabel: { tr: 'Ünite 2 · Kafe & İsim Tamlaması', en: 'Unit 2 · Café & Possessive' },
    partnerName: 'Can · İstanbul',
    partnerRole: { tr: 'Ana Dili: Türkçe', en: 'Native: Turkish' },
    original: 'Orta şekerli bir Türk kahve alabilir miyim, lütfen?',
    corrected: 'Orta şekerli bir Türk kahvesi alabilir miyim, lütfen?',
    note: {
      tr: 'İsim tamlamasında "-si" iyelik eki eklenir: Türk kahvesi.',
      en: 'Indefinite noun compounds take the 3rd-person suffix: Türk kahvesi.',
    },
  },
};
