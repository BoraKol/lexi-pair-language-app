import type { Unit } from '../../domain/types/language';

export const ENGLISH_UNITS: Unit[] = [
  {
    id: 'en-u1',
    lang: 'en',
    order: 1,
    level: 'A1',
    title: {
      tr: 'Tanışma, Selamlaşma & Temel SVO Dizilimi',
      en: 'Greetings, Introductions & Core SVO Order',
    },
    subtitle: {
      tr: 'Doğal tanışma ifadeleri, "be" fiili ve İngilizcede özne-fiil-nesne (SVO) düzeni.',
      en: 'Natural introductions, the verb "be", and Subject-Verb-Object word order.',
    },
    estimatedMinutes: 11,
    grammar: {
      title: { tr: 'SVO Söz Dizimi ve Doğal Kısa Formlar', en: 'SVO Word Order & Natural Contractions' },
      summary: {
        tr: 'İngilizcede düz cümleler Özne + Fiil + Nesne sırasını izler. Konuşma dilinde "I’m, I live, What do you do?" kalıpları doğaldır.',
        en: 'English statements strictly follow Subject + Verb + Object. Everyday speech uses contractions like "I’m" and "Where’re".',
      },
      points: [
        {
          heading: { tr: 'Özne + Fiil + Nesne (SVO)', en: 'Subject + Verb + Object' },
          explanation: {
            tr: 'Türkçeden farklı olarak fiil cümlenin sonunda değil, özneden hemen sonra gelir.',
            en: 'The main verb immediately follows the subject, before the object and time expression.',
          },
          formula: '[Subject] + [Verb] + [Object] + [Time/Place]',
          examples: [
            {
              target: 'I work as a designer in Istanbul.',
              translation: { tr: 'İstanbul’da tasarımcı olarak çalışıyorum.', en: 'I work as a designer in Istanbul.' },
            },
            {
              target: 'I’m learning English for my career.',
              translation: { tr: 'Kariyerim için İngilizce öğreniyorum.', en: 'I’m learning English for my career.' },
            },
          ],
        },
        {
          heading: { tr: 'Soru Kurarken "do / are" Yardımcıları', en: 'Questions with "do / are"' },
          explanation: {
            tr: 'Durum sorularında "are" (Where are you from?), eylem sorularında "do" (What do you do?) kullanılır.',
            en: 'Use "are" for states/origin and "do" for action verbs.',
          },
          formula: 'Where are you from? · What do you do?',
          examples: [
            {
              target: 'Lovely to meet you! Where are you based?',
              translation: { tr: 'Tanıştığımıza memnun oldum! Nerede yaşıyorsun?', en: 'Lovely to meet you! Where are you based?' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'en-u1-v1',
        phrase: 'Nice to meet you',
        transliteration: '/naɪs tə miːt juː/',
        translation: { tr: 'Tanıştığımıza memnun oldum', en: 'Nice to meet you' },
        example: 'Hi Emma, I’m Emre. Nice to meet you!',
        exampleTranslation: { tr: 'Merhaba Emma, ben Emre. Tanıştığımıza memnun oldum!', en: 'Hi Emma, I’m Emre. Nice to meet you!' },
        partOfSpeech: { tr: 'Selamlaşma', en: 'Greeting' },
        matchTokens: ['nice to meet', 'lovely to meet', 'pleased to meet'],
      },
      {
        id: 'en-u1-v2',
        phrase: 'I’m from …',
        transliteration: '/aɪm frɒm/',
        translation: { tr: '…’lıyım / …’dan geliyorum', en: 'I’m from …' },
        example: 'I’m from Ankara, and I moved here recently.',
        exampleTranslation: { tr: 'Ankaralıyım ve buraya yakın zamanda taşındım.', en: 'I’m from Ankara, and I moved here recently.' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['from', 'based in', 'live in'],
      },
      {
        id: 'en-u1-v3',
        phrase: 'What do you do?',
        transliteration: '/wɒt duː juː duː/',
        translation: { tr: 'Ne iş yapıyorsun?', en: 'What do you do for a living?' },
        example: 'That sounds exciting! What do you do?',
        exampleTranslation: { tr: 'Kulağa harika geliyor! Ne iş yapıyorsun?', en: 'That sounds exciting! What do you do?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['what do you do', 'work as', 'study'],
      },
      {
        id: 'en-u1-v4',
        phrase: 'How’s it going?',
        transliteration: '/haʊz ɪt ˈɡəʊɪŋ/',
        translation: { tr: 'Nasıl gidiyor?', en: 'How’s it going?' },
        example: 'Hey! How’s it going today?',
        exampleTranslation: { tr: 'Selam! Bugün nasıl gidiyor?', en: 'Hey! How’s it going today?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['how’s it going', 'how is it going', 'how are you'],
      },
      {
        id: 'en-u1-v5',
        phrase: 'I’m learning English for …',
        transliteration: '/aɪm ˈlɜːnɪŋ ˈɪŋɡlɪʃ fɔː/',
        translation: { tr: '… için İngilizce öğreniyorum', en: 'I’m learning English for …' },
        example: 'I’m learning English for international meetings.',
        exampleTranslation: { tr: 'Uluslararası toplantılar için İngilizce öğreniyorum.', en: 'I’m learning English for international meetings.' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['learning english', 'practicing', 'studying'],
      },
      {
        id: 'en-u1-v6',
        phrase: 'That sounds great',
        transliteration: '/ðæt saʊndz ɡreɪt/',
        translation: { tr: 'Kulağa harika geliyor', en: 'That sounds great' },
        example: 'A quiet café study session? That sounds great!',
        exampleTranslation: { tr: 'Sakin bir kafede çalışma oturumu mu? Kulağa harika geliyor!', en: 'A quiet café study session? That sounds great!' },
        partOfSpeech: { tr: 'İfade', en: 'Phrase' },
        matchTokens: ['sounds great', 'sounds good', 'glad'],
      },
    ],
    dialogue: {
      setting: { tr: 'Londra’da bir kitap kulübü buluşması', en: 'A quiet book club meetup in London' },
      lines: [
        {
          speaker: 'Emma',
          role: { tr: 'Londralı', en: 'London Local' },
          text: 'Hi there! I’m Emma. How’s it going?',
          translation: { tr: 'Merhaba! Ben Emma. Nasıl gidiyor?', en: 'Hi there! I’m Emma. How’s it going?' },
        },
        {
          speaker: 'Emre',
          role: { tr: 'Katılımcı', en: 'Participant' },
          text: 'Hi Emma, I’m Emre. Nice to meet you! Everything is going well.',
          translation: { tr: 'Merhaba Emma, ben Emre. Tanıştığımıza memnun oldum! Her şey yolunda.', en: 'Hi Emma, I’m Emre. Nice to meet you! Everything is going well.' },
        },
        {
          speaker: 'Emma',
          role: { tr: 'Londralı', en: 'London Local' },
          text: 'Nice to meet you too. Where are you from?',
          translation: { tr: 'Ben de memnun oldum. Nerelisin?', en: 'Nice to meet you too. Where are you from?' },
        },
        {
          speaker: 'Emre',
          role: { tr: 'Katılımcı', en: 'Participant' },
          text: 'I’m from Istanbul. I work in software and I’m learning English for my career.',
          translation: { tr: 'İstanbulluyum. Yazılımda çalışıyorum ve kariyerim için İngilizce öğreniyorum.', en: 'I’m from Istanbul. I work in software and I’m learning English for my career.' },
        },
      ],
    },
    quiz: [
      {
        id: 'en-u1-q1',
        type: 'multiple-choice',
        prompt: {
          tr: 'Birine mesleğini doğal biçimde sormak için hangi soru kullanılır?',
          en: 'Which question naturally asks someone about their job?',
        },
        options: ['What are you doing now?', 'What do you do?', 'Where do you make?', 'How do you work?'],
        correctAnswer: 'What do you do?',
        explanation: {
          tr: '"What do you do?" meslek sorar; "What are you doing?" ise şu an ne yaptığını sorar.',
          en: '"What do you do?" asks about occupation, whereas "What are you doing?" asks about the current moment.',
        },
      },
      {
        id: 'en-u1-q2',
        type: 'fill-blank',
        prompt: {
          tr: 'Doğru yardımcı fiille boşluğu doldur:',
          en: 'Fill in the blank with the right verb:',
        },
        contextSentence: 'Where ___ you from?',
        correctAnswer: 'are',
        explanation: {
          tr: '"you" öznesiyle "be" fiili "are" olarak çekimlenir.',
          en: 'The verb "be" conjugates as "are" with "you".',
        },
      },
      {
        id: 'en-u1-q3',
        type: 'sentence-builder',
        prompt: {
          tr: '"Kariyerim için İngilizce öğreniyorum." cümlesini kur:',
          en: 'Arrange the tiles to form "I am learning English for my career."',
        },
        tiles: ['English', 'learning', 'for', 'I’m', 'my', 'career.'],
        correctAnswer: 'I’m learning English for my career.',
        explanation: {
          tr: 'SVO düzeni: Özne+yardımcı (I’m) + fiil (learning) + nesne (English) + amaç (for my career).',
          en: 'SVO order: Subject (I’m) + verb (learning) + object (English) + purpose (for my career).',
        },
      },
      {
        id: 'en-u1-q4',
        type: 'multiple-choice',
        prompt: {
          tr: 'Hangi cümle İngilizce SVO dizilimine uygundur?',
          en: 'Which sentence follows correct English SVO word order?',
        },
        options: [
          'I every day English study.',
          'I study English every day.',
          'Study I English every day.',
          'I English study every day.',
        ],
        correctAnswer: 'I study English every day.',
        explanation: {
          tr: 'İngilizcede fiil özneden hemen sonra, zaman zarfı ise genelde cümle sonunda gelir.',
          en: 'The verb follows the subject directly, and frequency/time expressions typically sit at the end.',
        },
      },
      {
        id: 'en-u1-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"Tanıştığımıza memnun oldum" ifadesini tamamla:',
          en: 'Complete "Nice to meet you":',
        },
        contextSentence: 'Nice to ___ you!',
        correctAnswer: 'meet',
        explanation: {
          tr: '"meet" tanışmak/buluşmak anlamına gelir.',
          en: '"meet" is the verb used for first introductions.',
        },
      },
    ],
    writingPrompt: {
      tr: 'İngilizce 2–3 cümleyle kendini, şehrini ve İngilizce öğrenme hedefini tanıt.',
      en: 'Introduce yourself, your city, and your English learning goal in 2–3 sentences.',
    },
    mission: {
      title: { tr: 'Londra Tanışma Görevi', en: 'London Intro Mission' },
      instruction: {
        tr: 'Emma ile tanışma sohbetinde en az 3 hedef ifadeyi kullan:',
        en: 'Use at least 3 of these expressions in an intro chat with Emma:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'Nice to meet you', tokens: ['nice to meet', 'lovely to meet'] },
        { label: 'I’m from …', tokens: ['from', 'live in'] },
        { label: 'What do you do?', tokens: ['what do you do', 'work', 'study'] },
        { label: 'learning English', tokens: ['learning english', 'practicing'] },
      ],
    },
  },
  {
    id: 'en-u2',
    lang: 'en',
    order: 2,
    level: 'A2',
    title: {
      tr: 'Kafe, Nazik Modallar & Günlük İstekler',
      en: 'Café, Polite Modals & Everyday Requests',
    },
    subtitle: {
      tr: '"Could I have… / Would you mind…" kalıpları ve sayılabilen/sayılamayan içecek isimleri.',
      en: 'Using "Could I have…" and "I’d like…" naturally alongside countable/uncountable nouns.',
    },
    estimatedMinutes: 12,
    grammar: {
      title: { tr: 'Nazik Modallar: Could I / I’d like', en: 'Polite Modals: Could I / I’d like' },
      summary: {
        tr: '"Give me" veya "I want" yerine İngilizcede daima "Could I have…" ya da "I’d like…" kullanılır.',
        en: 'Replace blunt "I want" with "Could I have…" or "I’d like…" for warm, natural requests.',
      },
      points: [
        {
          heading: { tr: 'Kafe ve Restoranda Kibarlık', en: 'Warm Politeness at Cafés' },
          explanation: {
            tr: '"Could I possibly…" veya "Could I get…" hem Londra’da hem uluslararası ortamda çok doğaldır.',
            en: '"Could I get…" or "I’d love a…" sounds friendly and natural in any English-speaking café.',
          },
          formula: 'Could I have a/some [item], please? · I’d like to pay by card.',
          examples: [
            {
              target: 'Could I have an oat flat white to stay, please?',
              translation: { tr: 'Burada içmek için yulaf sütlü bir flat white alabilir miyim, lütfen?', en: 'Could I have an oat flat white to stay, please?' },
            },
            {
              target: 'Could we get the bill when you have a moment?',
              translation: { tr: 'Müsait olduğunuzda hesabı alabilir miyiz?', en: 'Could we get the bill when you have a moment?' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'en-u2-v1',
        phrase: 'Could I have …?',
        transliteration: '/kʊd aɪ hæv/',
        translation: { tr: '… alabilir miyim?', en: 'Could I have …?' },
        example: 'Could I have a pot of Earl Grey tea, please?',
        exampleTranslation: { tr: 'Bir demlik Earl Grey çayı alabilir miyim, lütfen?', en: 'Could I have a pot of Earl Grey tea, please?' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['could i have', 'could i get', 'may i have'],
      },
      {
        id: 'en-u2-v2',
        phrase: 'I’d like …',
        transliteration: '/aɪd laɪk/',
        translation: { tr: '… istiyorum / arzu ederim', en: 'I would like …' },
        example: 'I’d like a slice of lemon cake as well.',
        exampleTranslation: { tr: 'Bir dilim limonlu kek de istiyorum.', en: 'I’d like a slice of lemon cake as well.' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['i’d like', 'would like', 'i would like'],
      },
      {
        id: 'en-u2-v3',
        phrase: 'To stay or to go?',
        transliteration: '/tə steɪ ɔː tə ɡəʊ/',
        translation: { tr: 'Burada mı yoksa paket mi?', en: 'For here or takeaway?' },
        example: 'To stay, please — I’ll sit by the window.',
        exampleTranslation: { tr: 'Burada lütfen, cam kenarına oturacağım.', en: 'To stay, please — I’ll sit by the window.' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['to stay', 'to go', 'takeaway'],
      },
      {
        id: 'en-u2-v4',
        phrase: 'Could I get the bill?',
        transliteration: '/kʊd aɪ ɡet ðə bɪl/',
        translation: { tr: 'Hesabı alabilir miyim?', en: 'Could I get the bill?' },
        example: 'Excuse me, could I get the bill whenever you’re ready?',
        exampleTranslation: { tr: 'Affedersiniz, müsait olunca hesabı alabilir miyim?', en: 'Excuse me, could I get the bill whenever you’re ready?' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['bill', 'check'],
      },
      {
        id: 'en-u2-v5',
        phrase: 'Pay by card',
        transliteration: '/peɪ baɪ kɑːd/',
        translation: { tr: 'Kartla ödemek', en: 'Pay by card' },
        example: 'Is it alright if I pay by card?',
        exampleTranslation: { tr: 'Kartla ödesem olur mu?', en: 'Is it alright if I pay by card?' },
        partOfSpeech: { tr: 'Fiil Kalıbı', en: 'Verb Phrase' },
        matchTokens: ['by card', 'contactless', 'card'],
      },
      {
        id: 'en-u2-v6',
        phrase: 'Do you have any …?',
        transliteration: '/duː juː hæv ˈeni/',
        translation: { tr: 'Hiç … var mı?', en: 'Do you have any …?' },
        example: 'Do you have any oat milk or almond milk?',
        exampleTranslation: { tr: 'Yulaf sütü veya badem sütünüz var mı?', en: 'Do you have any oat milk or almond milk?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['do you have', 'any'],
      },
    ],
    dialogue: {
      setting: { tr: 'Bloomsbury’de bir kütüphane kafesi', en: 'A library café in Bloomsbury' },
      lines: [
        {
          speaker: 'Emma',
          role: { tr: 'Barista', en: 'Barista' },
          text: 'Morning! What can I get for you today?',
          translation: { tr: 'Günaydın! Bugün size ne hazırlayabilirim?', en: 'Morning! What can I get for you today?' },
        },
        {
          speaker: 'Emre',
          role: { tr: 'Müşteri', en: 'Customer' },
          text: 'Could I have a flat white, please? Do you have any oat milk?',
          translation: { tr: 'Bir flat white alabilir miyim lütfen? Yulaf sütünüz var mı?', en: 'Could I have a flat white, please? Do you have any oat milk?' },
        },
        {
          speaker: 'Emma',
          role: { tr: 'Barista', en: 'Barista' },
          text: 'We certainly do! Is that to stay or to go?',
          translation: { tr: 'Elbette var! Burada mı içeceksiniz paket mi?', en: 'We certainly do! Is that to stay or to go?' },
        },
        {
          speaker: 'Emre',
          role: { tr: 'Müşteri', en: 'Customer' },
          text: 'To stay, thanks. I’d like to pay by card if that’s okay.',
          translation: { tr: 'Burada, teşekkürler. Uygunsa kartla ödemek istiyorum.', en: 'To stay, thanks. I’d like to pay by card if that’s okay.' },
        },
      ],
    },
    quiz: [
      {
        id: 'en-u2-q1',
        type: 'multiple-choice',
        prompt: {
          tr: 'Bir kafede en nazik ve doğal sipariş cümlesi hangisidir?',
          en: 'Which is the most polite and natural way to order at a café?',
        },
        options: [
          'Give me a tea now.',
          'I want a tea.',
          'Could I have a tea, please?',
          'Bring a tea to me.',
        ],
        correctAnswer: 'Could I have a tea, please?',
        explanation: {
          tr: '"Could I have …, please?" İngilizcede en nazik ve standart sipariş kalıbıdır.',
          en: '"Could I have …, please?" is the standard polite modal request.',
        },
      },
      {
        id: 'en-u2-q2',
        type: 'fill-blank',
        prompt: {
          tr: 'Soru cümlesinde sayılamayan isimle kullanılan kelimeyi yaz ("some / any"):',
          en: 'Fill in "some" or "any" for this question:',
        },
        contextSentence: 'Do you have ___ decaf coffee?',
        correctAnswer: 'any',
        explanation: {
          tr: 'Genel varlık sorularında "any" kullanılır: Do you have any …?',
          en: 'Use "any" in open questions asking whether something is available.',
        },
      },
      {
        id: 'en-u2-q3',
        type: 'sentence-builder',
        prompt: {
          tr: '"Kartla ödeyebilir miyim?" sorusunu oluştur:',
          en: 'Build the question "Can I pay by card?"',
        },
        tiles: ['card?', 'Can', 'by', 'pay', 'I'],
        correctAnswer: 'Can I pay by card?',
        explanation: {
          tr: 'Ödeme yöntemleri "by" edatıyla kullanılır: pay by card (nakit için: pay in cash).',
          en: 'Use "by" for card payments ("pay by card") and "in" for cash ("pay in cash").',
        },
      },
      {
        id: 'en-u2-q4',
        type: 'multiple-choice',
        prompt: {
          tr: 'Hesap isterken hangi ifade doğal değildir?',
          en: 'Which option sounds unnatural when asking for the bill?',
        },
        options: [
          'Could we get the bill, please?',
          'May I have the check, please?',
          'Could I pay at the counter?',
          'Give me the price paper.',
        ],
        correctAnswer: 'Give me the price paper.',
        explanation: {
          tr: 'Hesap için "the bill" (UK) veya "the check" (US) kullanılır.',
          en: 'Use "the bill" (UK) or "the check" (US) for restaurant bills.',
        },
      },
      {
        id: 'en-u2-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"Bir dilim kek istiyorum" cümlesini nazikçe tamamla:',
          en: 'Complete the polite request "I would like a slice of cake":',
        },
        contextSentence: 'I’d ___ a slice of cake, please.',
        correctAnswer: 'like',
        explanation: {
          tr: '"I’d like" = "I would like" nazik istek kalıbıdır.',
          en: '"I’d like" is short for "I would like".',
        },
      },
    ],
    writingPrompt: {
      tr: 'Londra’daki bir kafede siparişini ver, içeceğini özelleştir ve ödeme şeklini sor (2–3 cümle).',
      en: 'Order at a London café, customize your drink, and ask about payment (2–3 sentences).',
    },
    mission: {
      title: { tr: 'Londra Kafe Görevi', en: 'London Café Mission' },
      instruction: {
        tr: 'Emma ile kafe diyaloğunda şu 4 kalıptan en az 3’ünü kullan:',
        en: 'Use at least 3 of these 4 phrases in a café chat with Emma:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'Could I have …', tokens: ['could i have', 'could i get', 'may i'] },
        { label: 'I’d like …', tokens: ['like', 'would like'] },
        { label: 'to stay / to go', tokens: ['to stay', 'to go', 'takeaway'] },
        { label: 'bill / pay by card', tokens: ['bill', 'check', 'card'] },
      ],
    },
  },
  {
    id: 'en-u3',
    lang: 'en',
    order: 3,
    level: 'B1',
    title: {
      tr: 'Şehirde Yön, Zaman Edatları & Plan Yapma',
      en: 'City Directions, Time Prepositions & Plans',
    },
    subtitle: {
      tr: '"at / on / in" zaman ayrımı, yol tarifi ve "going to / Present Continuous" ile planlama.',
      en: 'Mastering at/on/in time prepositions, directions, and making concrete plans.',
    },
    estimatedMinutes: 14,
    grammar: {
      title: { tr: 'at / on / in ve Kesin Planlar', en: 'at / on / in & Concrete Arrangements' },
      summary: {
        tr: 'Saatlerde "at" (at 6 PM), günlerde "on" (on Saturday), aylarda/gün bölümlerinde "in" (in the morning) kullanılır.',
        en: 'Use "at" for exact times, "on" for days/dates, and "in" for months, seasons, and parts of the day.',
      },
      points: [
        {
          heading: { tr: 'Zaman Piramidi: at · on · in', en: 'Time Prepositions: at · on · in' },
          explanation: {
            tr: 'Buluşma ayarlarken "Shall we meet on Saturday at 3 PM?" kalıbı kusursuzdur.',
            en: 'Pair "on + day" with "at + clock time" for crisp meeting plans.',
          },
          formula: 'at 5:30 · on Friday · in the afternoon',
          examples: [
            {
              target: 'We’re meeting on Saturday at 2 PM near the station.',
              translation: { tr: 'Cumartesi saat 14’te istasyonun yanında buluşuyoruz.', en: 'We’re meeting on Saturday at 2 PM near the station.' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'en-u3-v1',
        phrase: 'How do I get to …?',
        transliteration: '/haʊ duː aɪ ɡet tuː/',
        translation: { tr: '…’ya nasıl giderim?', en: 'How do I get to …?' },
        example: 'Excuse me, how do I get to the British Museum?',
        exampleTranslation: { tr: 'Affedersiniz, British Museum’a nasıl giderim?', en: 'Excuse me, how do I get to the British Museum?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['how do i get', 'get to'],
      },
      {
        id: 'en-u3-v2',
        phrase: 'Go straight ahead',
        transliteration: '/ɡəʊ streɪt əˈhed/',
        translation: { tr: 'Düz ileri git', en: 'Go straight ahead' },
        example: 'Go straight ahead for two blocks, then turn left.',
        exampleTranslation: { tr: 'İki blok düz git, sonra sola dön.', en: 'Go straight ahead for two blocks, then turn left.' },
        partOfSpeech: { tr: 'Yön', en: 'Direction' },
        matchTokens: ['straight', 'turn left', 'turn right'],
      },
      {
        id: 'en-u3-v3',
        phrase: 'Shall we meet …?',
        transliteration: '/ʃæl wiː miːt/',
        translation: { tr: '… buluşalım mı?', en: 'Shall we meet …?' },
        example: 'Shall we meet on Sunday afternoon?',
        exampleTranslation: { tr: 'Pazar öğleden sonra buluşalım mı?', en: 'Shall we meet on Sunday afternoon?' },
        partOfSpeech: { tr: 'Plan', en: 'Plan' },
        matchTokens: ['shall we meet', 'let’s meet', 'meet on', 'meet at'],
      },
      {
        id: 'en-u3-v4',
        phrase: 'Take the underground / subway',
        transliteration: '/teɪk ði ˈʌndəɡraʊnd/',
        translation: { tr: 'Metroya binmek', en: 'Take the underground / subway' },
        example: 'It’s fastest to take the underground to King’s Cross.',
        exampleTranslation: { tr: 'King’s Cross’a metroyla gitmek en hızlısı.', en: 'It’s fastest to take the underground to King’s Cross.' },
        partOfSpeech: { tr: 'Ulaşım', en: 'Transit' },
        matchTokens: ['underground', 'subway', 'tube', 'train', 'bus'],
      },
      {
        id: 'en-u3-v5',
        phrase: 'Walking distance',
        transliteration: '/ˈwɔːkɪŋ ˈdɪstəns/',
        translation: { tr: 'Yürüme mesafesinde', en: 'Walking distance' },
        example: 'The gallery is within walking distance of the café.',
        exampleTranslation: { tr: 'Galeri kafeye yürüme mesafesinde.', en: 'The gallery is within walking distance of the café.' },
        partOfSpeech: { tr: 'İfade', en: 'Phrase' },
        matchTokens: ['walking distance', 'minutes walk', 'close'],
      },
      {
        id: 'en-u3-v6',
        phrase: 'Are you free this weekend?',
        transliteration: '/ɑː juː friː ðɪs ˌwiːkˈend/',
        translation: { tr: 'Bu hafta sonu müsait misin?', en: 'Are you free this weekend?' },
        example: 'Are you free this weekend to visit the exhibition?',
        exampleTranslation: { tr: 'Sergiyi gezmek için bu hafta sonu müsait misin?', en: 'Are you free this weekend to visit the exhibition?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['free', 'weekend', 'tomorrow'],
      },
    ],
    dialogue: {
      setting: { tr: 'Hafta sonu müze buluşması', en: 'Arranging a weekend gallery trip' },
      lines: [
        {
          speaker: 'Emma',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Are you free this weekend? There’s a great photography exhibition.',
          translation: { tr: 'Bu hafta sonu müsait misin? Harika bir fotoğraf sergisi var.', en: 'Are you free this weekend? There’s a great photography exhibition.' },
        },
        {
          speaker: 'Emre',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Yes! Shall we meet on Saturday at 2 PM? How do I get to the gallery?',
          translation: { tr: 'Evet! Cumartesi saat 14’te buluşalım mı? Galeriye nasıl giderim?', en: 'Yes! Shall we meet on Saturday at 2 PM? How do I get to the gallery?' },
        },
        {
          speaker: 'Emma',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Take the underground to Southbank, then go straight ahead for five minutes.',
          translation: { tr: 'Southbank’e kadar metroya bin, sonra beş dakika düz yürü.', en: 'Take the underground to Southbank, then go straight ahead for five minutes.' },
        },
        {
          speaker: 'Emre',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Sounds easy—glad it’s within walking distance!',
          translation: { tr: 'Kolay görünüyor, yürüme mesafesinde olmasına sevindim!', en: 'Sounds easy—glad it’s within walking distance!' },
        },
      ],
    },
    quiz: [
      {
        id: 'en-u3-q1',
        type: 'multiple-choice',
        prompt: {
          tr: 'Boşluklar için doğru edat çifti hangisidir: "Let’s meet ___ Saturday ___ 4 PM."',
          en: 'Choose the right preposition pair: "Let’s meet ___ Saturday ___ 4 PM."',
        },
        options: ['in / on', 'on / at', 'at / on', 'on / in'],
        correctAnswer: 'on / at',
        explanation: {
          tr: 'Günler için "on" (on Saturday), saatler için "at" (at 4 PM) kullanılır.',
          en: 'Use "on" for days of the week and "at" for exact clock times.',
        },
      },
      {
        id: 'en-u3-q2',
        type: 'fill-blank',
        prompt: {
          tr: '"İstasyona nasıl giderim?" sorusundaki eksik fiili yaz:',
          en: 'Fill in the verb for "How do I get to the station?":',
        },
        contextSentence: 'How do I ___ to the station?',
        correctAnswer: 'get',
        explanation: {
          tr: '"get to [place]" bir yere ulaşmak anlamında en doğal yapıdır.',
          en: '"get to" is the standard idiomatic verb for reaching a destination.',
        },
      },
      {
        id: 'en-u3-q3',
        type: 'sentence-builder',
        prompt: {
          tr: '"Cumartesi saat 3’te buluşalım mı?" cümlesini kur:',
          en: 'Build "Shall we meet on Saturday at 3?"',
        },
        tiles: ['on', 'meet', 'Shall', 'Saturday', 'we', 'at', '3?'],
        correctAnswer: 'Shall we meet on Saturday at 3?',
        explanation: {
          tr: '"Shall we + fiil" nazik ve doğal bir öneri yapısıdır.',
          en: '"Shall we + base verb" is a polite way to propose a plan.',
        },
      },
      {
        id: 'en-u3-q4',
        type: 'multiple-choice',
        prompt: {
          tr: '"Yürüme mesafesinde" anlamına gelen ifade hangisidir?',
          en: 'Which phrase means close enough to walk?',
        },
        options: ['Within walking distance', 'Inside foot length', 'Under step road', 'Beside running way'],
        correctAnswer: 'Within walking distance',
        explanation: {
          tr: '"within walking distance" (veya "a five-minute walk") doğal İngilizce kalıbıdır.',
          en: '"within walking distance" is the natural collocation.',
        },
      },
      {
        id: 'en-u3-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"Düz ileri git" ifadesini tamamla:',
          en: 'Complete "Go straight ahead":',
        },
        contextSentence: 'Go ___ ahead for two blocks.',
        correctAnswer: 'straight',
        explanation: {
          tr: '"go straight ahead" dümdüz devam etmek demektir.',
          en: '"go straight ahead" means continue forward without turning.',
        },
      },
    ],
    writingPrompt: {
      tr: 'Bir arkadaşınla hafta sonu buluşması planla: gün/saat (on/at), ulaşım ve kısa yol tarifi yaz (2–3 cümle).',
      en: 'Propose a weekend meetup using on/at time prepositions, transport, and a short direction (2–3 sentences).',
    },
    mission: {
      title: { tr: 'Şehir & Plan Görevi', en: 'City & Plans Mission' },
      instruction: {
        tr: 'Emma ile buluşma planlarken en az 3 hedef ifadeyi kullan:',
        en: 'Use at least 3 target phrases while planning an outing with Emma:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'How do I get to …', tokens: ['how do i get', 'get to'] },
        { label: 'straight / turn left', tokens: ['straight', 'left', 'right'] },
        { label: 'Shall we meet / free', tokens: ['meet', 'free', 'weekend'] },
        { label: 'underground / walking distance', tokens: ['underground', 'subway', 'tube', 'walking', 'bus'] },
      ],
    },
  },
];
