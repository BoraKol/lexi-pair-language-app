import type { Unit } from '../../domain/types/language';

export const TURKISH_UNITS: Unit[] = [
  {
    id: 'tr-u1',
    lang: 'tr',
    order: 1,
    level: 'A1',
    title: {
      tr: 'Tanışma, Selamlaşma & Ünlü Uyumu / SOV',
      en: 'Greetings, Introductions & Vowel Harmony / SOV',
    },
    subtitle: {
      tr: 'Türkçede eklemeli yapı, dörtlü ünlü uyumu ve özne-nesne-yüklem (SOV) söz dizimi.',
      en: 'Agglutinative suffixes, four-way vowel harmony, and Subject-Object-Verb word order.',
    },
    estimatedMinutes: 12,
    grammar: {
      title: { tr: 'Ünlü Uyumu ve Soru Eki "mı / mi / mu / mü"', en: 'Vowel Harmony & Question Particle' },
      summary: {
        tr: 'Türkçede ekler kök kelimenin son ünlüsüne uyum sağlar. Soru eki "mı/mi/mu/mü" ayrı yazılır ve yüklem genelde cümlenin sonundadır.',
        en: 'Suffixes harmonize with the last vowel of the stem. The question particle "mı/mi/mu/mü" is written separately, and verbs typically come last (SOV).',
      },
      points: [
        {
          heading: { tr: 'Dörtlü Ünlü Uyumu (ı / i / u / ü)', en: '4-Way Vowel Harmony' },
          explanation: {
            tr: 'Son ünlü a/ı → ı, e/i → i, o/u → u, ö/ü → ü eki seçilir. Örn. "Nasılsın?" (-ı), "İyi misin?" (-i).',
            en: 'Last vowel a/ı → ı, e/i → i, o/u → u, ö/ü → ü. Example: "Memnun oldum", "İyi misin?".',
          },
          formula: 'a,ı → ı · e,i → i · o,u → u · ö,ü → ü',
          examples: [
            {
              target: 'Merhaba! Benim adım Can. Senin adın ne?',
              translation: { tr: 'Merhaba! Benim adım Can. Senin adın ne?', en: 'Hello! My name is Can. What is your name?' },
            },
            {
              target: 'İstanbul’da yaşıyorum ve Türkçe öğretiyorum.',
              translation: { tr: 'İstanbul’da yaşıyorum ve Türkçe öğretiyorum.', en: 'I live in Istanbul and I teach Turkish.' },
            },
          ],
        },
        {
          heading: { tr: 'Kişi Ekleri (-ım / -im / -um / -üm)', en: 'Personal Endings on Nouns' },
          explanation: {
            tr: '"Ben öğrenciyim" ifadesinde "am" yerine ismin sonuna gelen kişi eki kullanılır.',
            en: 'Instead of a separate "am/is/are", attach the personal suffix directly to the predicate noun or adjective.',
          },
          formula: 'Ben öğrenci-yim · Ben İyiy-im · Nereli-sin?',
          examples: [
            {
              target: 'Tanıştığımıza çok memnun oldum!',
              translation: { tr: 'Tanıştığımıza çok memnun oldum!', en: 'Very pleased to meet you!' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'tr-u1-v1',
        phrase: 'Merhaba',
        transliteration: 'mer-ha-ba',
        translation: { tr: 'Merhaba', en: 'Hello' },
        example: 'Merhaba! Hoş geldiniz.',
        exampleTranslation: { tr: 'Merhaba! Hoş geldiniz.', en: 'Hello! Welcome.' },
        partOfSpeech: { tr: 'Selamlaşma', en: 'Greeting' },
        matchTokens: ['merhaba', 'selam', 'günaydın'],
      },
      {
        id: 'tr-u1-v2',
        phrase: 'Benim adım …',
        transliteration: 'be-nim a-dım',
        translation: { tr: 'Benim adım …', en: 'My name is …' },
        example: 'Benim adım Anna, St. Petersburg’dan geliyorum.',
        exampleTranslation: { tr: 'Benim adım Anna, St. Petersburg’dan geliyorum.', en: 'My name is Anna, I come from St. Petersburg.' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['benim adım', 'adım'],
      },
      {
        id: 'tr-u1-v3',
        phrase: 'Nasılsın? / Nasılsınız?',
        transliteration: 'na-sıl-sın / na-sıl-sı-nız',
        translation: { tr: 'Nasılsın? (samimi) / Nasılsınız? (resmi)', en: 'How are you? (informal / formal)' },
        example: 'Günaydın Can! Bugün nasılsın?',
        exampleTranslation: { tr: 'Günaydın Can! Bugün nasılsın?', en: 'Good morning Can! How are you today?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['nasılsın', 'nasılsınız', 'iyiyim'],
      },
      {
        id: 'tr-u1-v4',
        phrase: 'Memnun oldum',
        transliteration: 'mem-nun ol-dum',
        translation: { tr: 'Memnun oldum', en: 'Nice to meet you' },
        example: 'Tanıştığımıza çok memnun oldum!',
        exampleTranslation: { tr: 'Tanıştığımıza çok memnun oldum!', en: 'So nice to meet you!' },
        partOfSpeech: { tr: 'İfade', en: 'Phrase' },
        matchTokens: ['memnun oldum', 'tanıştığımıza'],
      },
      {
        id: 'tr-u1-v5',
        phrase: 'Nerelisin?',
        transliteration: 'ne-re-li-sin',
        translation: { tr: 'Nerelisin?', en: 'Where are you from?' },
        example: 'Türkçen çok güzel! Nerelisin?',
        exampleTranslation: { tr: 'Türkçen çok güzel! Nerelisin?', en: 'Your Turkish is great! Where are you from?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['nerelisin', 'geliyorum', 'yaşıyorum'],
      },
      {
        id: 'tr-u1-v6',
        phrase: 'Türkçe öğreniyorum',
        transliteration: 'türk-çe öğ-re-ni-yo-rum',
        translation: { tr: 'Türkçe öğreniyorum', en: 'I am learning Turkish' },
        example: 'Üç aydır Türkçe öğreniyorum.',
        exampleTranslation: { tr: 'Üç aydır Türkçe öğreniyorum.', en: 'I have been learning Turkish for three months.' },
        partOfSpeech: { tr: 'Cümle', en: 'Sentence' },
        matchTokens: ['öğreniyorum', 'türkçe'],
      },
    ],
    dialogue: {
      setting: { tr: 'Karaköy’de boğaza bakan bir çay bahçesinde tanışma', en: 'First chat at a Bosphorus tea terrace in Karaköy' },
      lines: [
        {
          speaker: 'Can',
          role: { tr: 'İstanbullu', en: 'Istanbul Local' },
          text: 'Merhaba! Hoş geldin. Benim adım Can.',
          translation: { tr: 'Merhaba! Hoş geldin. Benim adım Can.', en: 'Hello! Welcome. My name is Can.' },
        },
        {
          speaker: 'Anna',
          role: { tr: 'Öğrenci', en: 'Learner' },
          text: 'Merhaba Can! Benim adım Anna. Tanıştığımıza çok memnun oldum.',
          translation: { tr: 'Merhaba Can! Benim adım Anna. Tanıştığımıza çok memnun oldum.', en: 'Hello Can! My name is Anna. Very nice to meet you.' },
        },
        {
          speaker: 'Can',
          role: { tr: 'İstanbullu', en: 'Istanbul Local' },
          text: 'Ben de memnun oldum! Nerelisin Anna?',
          translation: { tr: 'Ben de memnun oldum! Nerelisin Anna?', en: 'Nice to meet you too! Where are you from, Anna?' },
        },
        {
          speaker: 'Anna',
          role: { tr: 'Öğrenci', en: 'Learner' },
          text: 'Rusya’dan geliyorum. Günlük konuşma için Türkçe öğreniyorum.',
          translation: { tr: 'Rusya’dan geliyorum. Günlük konuşma için Türkçe öğreniyorum.', en: 'I am from Russia. I am learning Turkish for everyday conversation.' },
        },
      ],
    },
    quiz: [
      {
        id: 'tr-u1-q1',
        type: 'multiple-choice',
        prompt: {
          tr: 'Ünlü uyumuna göre "Sen hazır ___?" sorusuna hangi soru eki gelir?',
          en: 'Following 4-way vowel harmony, which question particle completes "Sen hazır ___?"',
        },
        options: ['misin', 'mısın', 'musun', 'müsün'],
        correctAnswer: 'mısın',
        explanation: {
          tr: '"hazır" kelimesinin son ünlüsü "ı" olduğu için soru eki "mısın" olur.',
          en: 'Because the final vowel of "hazır" is "ı", 4-way harmony selects "mısın".',
        },
      },
      {
        id: 'tr-u1-q2',
        type: 'fill-blank',
        prompt: {
          tr: '"Nice to meet you" anlamındaki kalıbı tamamla:',
          en: 'Complete the Turkish phrase for "Nice to meet you":',
        },
        contextSentence: 'Memnun ___!',
        correctAnswer: 'oldum',
        explanation: {
          tr: '"Memnun oldum" Türkçede en doğal tanışma ifadesidir.',
          en: '"Memnun oldum" is the standard phrase for nice to meet you.',
        },
      },
      {
        id: 'tr-u1-q3',
        type: 'sentence-builder',
        prompt: {
          tr: 'SOV dizilimine göre "Her gün Türkçe öğreniyorum." cümlesini kur:',
          en: 'Build "I study Turkish every day." in Turkish SOV order:',
        },
        tiles: ['öğreniyorum.', 'Türkçe', 'gün', 'Her'],
        correctAnswer: 'Her gün Türkçe öğreniyorum.',
        explanation: {
          tr: 'Türkçede yüklem ("öğreniyorum") cümlenin en sonunda yer alır.',
          en: 'In Turkish SOV order, the conjugated verb ("öğreniyorum") closes the sentence.',
        },
      },
      {
        id: 'tr-u1-q4',
        type: 'multiple-choice',
        prompt: {
          tr: '"Where are you from?" sorusunun tek kelimelik Türkçe karşılığı hangisidir?',
          en: 'Which single Turkish word asks "Where are you from?"',
        },
        options: ['Nasılsın?', 'Nerelisin?', 'Neredesin?', 'Kimsin?'],
        correctAnswer: 'Nerelisin?',
        explanation: {
          tr: '"Nerelisin?" memleket/köken sorar; "Neredesin?" ise şu anki konumu sorar.',
          en: '"Nerelisin?" asks about origin; "Neredesin?" asks about current physical location.',
        },
      },
      {
        id: 'tr-u1-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"My name is Anna" cümlesini tamamla:',
          en: 'Complete "My name is Anna":',
        },
        contextSentence: 'Benim ___ Anna.',
        correctAnswer: 'adım',
        explanation: {
          tr: '"ad" (name) + "-ım" (my) = "adım".',
          en: '"ad" (name) + possessive suffix "-ım" = "adım".',
        },
      },
    ],
    writingPrompt: {
      tr: 'Türkçe 2–3 cümleyle kendini tanıt: adını, geldiğin yeri ve Türkçe öğrenme nedenini yaz.',
      en: 'Introduce yourself in Turkish (2–3 sentences): share your name, origin, and why you learn Turkish.',
    },
    mission: {
      title: { tr: 'Karaköy Tanışma Görevi', en: 'Karaköy Intro Mission' },
      instruction: {
        tr: 'Can ile tanışma sohbetinde en az 3 hedef kalıbı kullan:',
        en: 'Use at least 3 target Turkish phrases in your intro chat with Can:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'Merhaba', tokens: ['merhaba', 'selam', 'günaydın'] },
        { label: 'Benim adım …', tokens: ['benim adım', 'adım'] },
        { label: 'Memnun oldum', tokens: ['memnun oldum', 'memnun'] },
        { label: 'Türkçe öğreniyorum', tokens: ['öğreniyorum', 'türkçe'] },
      ],
    },
  },
  {
    id: 'tr-u2',
    lang: 'tr',
    order: 2,
    level: 'A2',
    title: {
      tr: 'Kafe, Çay-Kahve & Nazik İstekler (-abilir miyim)',
      en: 'Café, Tea & Polite Requests (-abilir miyim)',
    },
    subtitle: {
      tr: 'Kafede sipariş verme, "-abilir miyim" nazik yeterlik yapısı ve hesap isteme.',
      en: 'Ordering tea and coffee naturally with "-abilir miyim" and asking for the check.',
    },
    estimatedMinutes: 13,
    grammar: {
      title: { tr: 'Nazik İstek Kalıbı: -abilir miyim?', en: 'Polite Request Pattern: -abilir miyim?' },
      summary: {
        tr: 'Türkçede kafede kibar sipariş vermek için fiile "-abilir / -ebilir" eki ve ardından ayrı yazılan "miyim?" eklenir.',
        en: 'To order politely in Turkish, attach "-abilir/-ebilir" to the verb stem followed by "miyim?" (May I …?).',
      },
      points: [
        {
          heading: { tr: 'al- + -abilir miyim? = alabilir miyim?', en: 'Verb + -(y)abilir miyim?' },
          explanation: {
            tr: '"Bir Türk kahvesi alabilir miyim?" veya "Hesabı alabilir miyim?" her ortamda doğal ve naziktir.',
            en: 'Adding "lütfen" (please) makes the request warm and idiomatic.',
          },
          formula: '[İçecek/Yiyecek] + alabilir miyim, lütfen?',
          examples: [
            {
              target: 'Orta şekerli bir Türk kahvesi alabilir miyim, lütfen?',
              translation: { tr: 'Orta şekerli bir Türk kahvesi alabilir miyim, lütfen?', en: 'May I have a medium-sweet Turkish coffee, please?' },
            },
            {
              target: 'Kartla ödeyebilir miyim?',
              translation: { tr: 'Kartla ödeyebilir miyim?', en: 'Can I pay by card?' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'tr-u2-v1',
        phrase: 'Alabilir miyim?',
        transliteration: 'a-la-bi-lir mi-yim',
        translation: { tr: 'Alabilir miyim?', en: 'May I have …?' },
        example: 'Bir bardak çay alabilir miyim, lütfen?',
        exampleTranslation: { tr: 'Bir bardak çay alabilir miyim, lütfen?', en: 'May I have a glass of tea, please?' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['alabilir miyim', 'istiyorum'],
      },
      {
        id: 'tr-u2-v2',
        phrase: 'Orta şekerli Türk kahvesi',
        transliteration: 'or-ta şe-ker-li türk kah-ve-si',
        translation: { tr: 'Orta şekerli Türk kahvesi', en: 'Medium-sweet Turkish coffee' },
        example: 'İki orta şekerli Türk kahvesi lütfen.',
        exampleTranslation: { tr: 'İki orta şekerli Türk kahvesi lütfen.', en: 'Two medium-sweet Turkish coffees please.' },
        partOfSpeech: { tr: 'İçecek', en: 'Drink' },
        matchTokens: ['kahve', 'çay'],
      },
      {
        id: 'tr-u2-v3',
        phrase: 'Hesabı alabilir miyim?',
        transliteration: 'he-sa-bı a-la-bi-lir mi-yim',
        translation: { tr: 'Hesabı alabilir miyim?', en: 'May I have the bill?' },
        example: 'Pardon, hesabı alabilir miyim?',
        exampleTranslation: { tr: 'Pardon, hesabı alabilir miyim?', en: 'Excuse me, may I have the bill?' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['hesap', 'hesabı'],
      },
      {
        id: 'tr-u2-v4',
        phrase: 'Kartla ödeyebilir miyim?',
        transliteration: 'kart-la ö-de-ye-bi-lir mi-yim',
        translation: { tr: 'Kartla ödeyebilir miyim?', en: 'Can I pay by card?' },
        example: 'Temassız kartla ödeyebilir miyim?',
        exampleTranslation: { tr: 'Temassız kartla ödeyebilir miyim?', en: 'Can I pay with contactless card?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['kartla', 'ödeyebilir'],
      },
      {
        id: 'tr-u2-v5',
        phrase: 'Elinize sağlık',
        transliteration: 'e-li-ni-ze sağ-lık',
        translation: { tr: 'Elinize sağlık', en: 'Bless your hands (compliment to cook/barista)' },
        example: 'Kahve harikaydı, elinize sağlık!',
        exampleTranslation: { tr: 'Kahve harikaydı, elinize sağlık!', en: 'The coffee was wonderful, compliments to you!' },
        partOfSpeech: { tr: 'Kültürel İfade', en: 'Cultural Phrase' },
        matchTokens: ['elinize sağlık', 'teşekkür'],
      },
      {
        id: 'tr-u2-v6',
        phrase: 'Lütfen / Teşekkür ederim',
        transliteration: 'lüt-fen / te-şek-kür e-de-rim',
        translation: { tr: 'Lütfen / Teşekkür ederim', en: 'Please / Thank you' },
        example: 'Bir su da alabilir miyim lütfen? Teşekkür ederim.',
        exampleTranslation: { tr: 'Bir su da alabilir miyim lütfen? Teşekkür ederim.', en: 'May I also have a water please? Thank you.' },
        partOfSpeech: { tr: 'Nezaket', en: 'Politeness' },
        matchTokens: ['lütfen', 'teşekkür'],
      },
    ],
    dialogue: {
      setting: { tr: 'Moda’da bir kahve evi', en: 'A neighborhood coffee house in Moda' },
      lines: [
        {
          speaker: 'Can',
          role: { tr: 'Barista', en: 'Barista' },
          text: 'Hoş geldiniz! Ne alırsınız?',
          translation: { tr: 'Hoş geldiniz! Ne alırsınız?', en: 'Welcome! What would you like?' },
        },
        {
          speaker: 'Anna',
          role: { tr: 'Müşteri', en: 'Guest' },
          text: 'Merhaba! Orta şekerli bir Türk kahvesi ve bir su alabilir miyim, lütfen?',
          translation: { tr: 'Merhaba! Orta şekerli bir Türk kahvesi ve bir su alabilir miyim, lütfen?', en: 'Hello! May I have a medium-sweet Turkish coffee and a water, please?' },
        },
        {
          speaker: 'Can',
          role: { tr: 'Barista', en: 'Barista' },
          text: 'Tabii, hemen hazırlıyorum. Yanında tatlı ister misiniz?',
          translation: { tr: 'Tabii, hemen hazırlıyorum. Yanında tatlı ister misiniz?', en: 'Of course, right away. Would you like a dessert with it?' },
        },
        {
          speaker: 'Anna',
          role: { tr: 'Müşteri', en: 'Guest' },
          text: 'Teşekkür ederim, sadece kahve. Kartla ödeyebilir miyim?',
          translation: { tr: 'Teşekkür ederim, sadece kahve. Kartla ödeyebilir miyim?', en: 'Thank you, just the coffee. Can I pay by card?' },
        },
      ],
    },
    quiz: [
      {
        id: 'tr-u2-q1',
        type: 'multiple-choice',
        prompt: {
          tr: 'Bir restoranda yemeği veya kahveyi yapan kişiye söylenen doğal kültürel ifade hangisidir?',
          en: 'Which cultural Turkish phrase compliments the person who prepared your coffee or meal?',
        },
        options: ['Geçmiş olsun', 'Elinize sağlık', 'Kolay gelsin', 'Hayırlı yolculuklar'],
        correctAnswer: 'Elinize sağlık',
        explanation: {
          tr: '"Elinize sağlık" yemek veya kahve hazırlayan kişiye teşekkür etmenin en sıcak yoludur.',
          en: '"Elinize sağlık" literally wishes health to the maker’s hands and is the classic dining compliment.',
        },
      },
      {
        id: 'tr-u2-q2',
        type: 'fill-blank',
        prompt: {
          tr: '"May I have a tea?" cümlesindeki nazik yapıyı tamamla:',
          en: 'Complete "May I have a tea?":',
        },
        contextSentence: 'Bir çay ___ miyim?',
        correctAnswer: 'alabilir',
        explanation: {
          tr: '"al-" + "-abilir" + "miyim" = "alabilir miyim?".',
          en: '"al-" (take) + "-abilir" (can) + "miyim?" (may I?).',
        },
      },
      {
        id: 'tr-u2-q3',
        type: 'sentence-builder',
        prompt: {
          tr: '"Hesabı alabilir miyim, lütfen?" cümlesini kur:',
          en: 'Build "May I have the bill, please?"',
        },
        tiles: ['alabilir', 'Hesabı', 'lütfen?', 'miyim,'],
        correctAnswer: 'Hesabı alabilir miyim, lütfen?',
        explanation: {
          tr: 'Belirtili nesne ("Hesabı") + yeterlik fiili ("alabilir") + soru eki ("miyim").',
          en: 'Definite object ("Hesabı") + modal verb ("alabilir") + question particle ("miyim").',
        },
      },
      {
        id: 'tr-u2-q4',
        type: 'multiple-choice',
        prompt: {
          tr: '"Kartla ödeyebilir miyim?" cümlesinde "-la" eki hangi anlamı katar?',
          en: 'What meaning does the suffix "-la" add in "Kartla ödeyebilir miyim?"',
        },
        options: ['with / by (ile)', 'from (-dan)', 'at / in (-da)', 'to (-a)'],
        correctAnswer: 'with / by (ile)',
        explanation: {
          tr: '"ile" edatı kelimeye "-la / -le" şeklinde bitişir: kart + ile → kartla.',
          en: '"ile" (with/by) attaches harmonically as "-la/-le": kartla (by card).',
        },
      },
      {
        id: 'tr-u2-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"Can I pay by card?" sorusunu tamamla:',
          en: 'Complete "Can I pay by card?":',
        },
        contextSentence: '___ ödeyebilir miyim?',
        correctAnswer: 'Kartla',
        acceptableAnswers: ['Kartla', 'kartla'],
        explanation: {
          tr: '"Kartla" (by card) ödeme aracını belirtir.',
          en: '"Kartla" means by card.',
        },
      },
    ],
    writingPrompt: {
      tr: 'İstanbul’daki bir kafede çay veya kahve sipariş et, şeker tercihini belirt ve kartla ödemeyi sor (2–3 cümle).',
      en: 'Order tea or coffee at an Istanbul café, specify sugar preference, and ask to pay by card (2–3 sentences).',
    },
    mission: {
      title: { tr: 'Moda Kafe Görevi', en: 'Moda Café Mission' },
      instruction: {
        tr: 'Can ile kafe sohbetinde en az 3 hedef ifadeyi kullan:',
        en: 'Use at least 3 target Turkish phrases in a café roleplay with Can:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'Alabilir miyim?', tokens: ['alabilir miyim', 'istiyorum'] },
        { label: 'çay / kahve', tokens: ['çay', 'kahve'] },
        { label: 'lütfen / teşekkür', tokens: ['lütfen', 'teşekkür'] },
        { label: 'hesap / kartla', tokens: ['hesap', 'hesabı', 'kartla'] },
      ],
    },
  },
  {
    id: 'tr-u3',
    lang: 'tr',
    order: 3,
    level: 'B1',
    title: {
      tr: 'Şehirde Yön, Vapur & Gelecek Planları (-ecek/-acak)',
      en: 'City Directions, Ferry & Future Plans (-ecek/-acak)',
    },
    subtitle: {
      tr: 'Yön tarifi sorma, ulaşım araçlarıyla "-la/-le" kullanımı ve gelecek zamanla plan kurma.',
      en: 'Asking directions, transit suffixes, and making plans with the Turkish future tense.',
    },
    estimatedMinutes: 14,
    grammar: {
      title: { tr: 'Gelecek Zaman (-acak / -ecek) ve Ünsüz Yumuşaması', en: 'Future Tense (-acak / -ecek) & Softening' },
      summary: {
        tr: 'Kalın ünlülerden sonra "-acak", ince ünlülerden sonra "-ecek" gelir. "Ben" çekiminde "k" harfi "ğ" olur: gideceğim, buluşacağız.',
        en: 'Attach "-acak" after back vowels and "-ecek" after front vowels. Before vowel endings, "k" softens to "ğ": gideceğim (I will go).',
      },
      points: [
        {
          heading: { tr: 'Plan Kurma: -acak / -ecek', en: 'Future Plans: -acak / -ecek' },
          explanation: {
            tr: '"Yarın Kadıköy’e vapurla gideceğim" gibi planlarda gelecek zaman netlik katar.',
            en: 'Use "-acağım / -eceğim" for personal plans and "-alım / -elim" for suggestions ("buluşalım").',
          },
          formula: 'git- → gideceğim · buluş- → buluşacağız · buluşalım mı?',
          examples: [
            {
              target: 'Cumartesi saat üçte vapur iskelesinde buluşalım mı?',
              translation: { tr: 'Cumartesi saat üçte vapur iskelesinde buluşalım mı?', en: 'Shall we meet at the ferry pier on Saturday at three?' },
            },
            {
              target: 'Dümdüz gidin, sonra ilk sokaktan sola dönün.',
              translation: { tr: 'Dümdüz gidin, sonra ilk sokaktan sola dönün.', en: 'Go straight ahead, then turn left at the first street.' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'tr-u3-v1',
        phrase: '… nasıl giderim?',
        transliteration: 'na-sıl gi-de-rim',
        translation: { tr: '… nasıl giderim?', en: 'How do I get to …?' },
        example: 'Affedersiniz, Galata Kulesi’ne nasıl giderim?',
        exampleTranslation: { tr: 'Affedersiniz, Galata Kulesi’ne nasıl giderim?', en: 'Excuse me, how do I get to Galata Tower?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['nasıl giderim', 'nerede'],
      },
      {
        id: 'tr-u3-v2',
        phrase: 'Dümdüz gidin',
        transliteration: 'düm-düz gi-din',
        translation: { tr: 'Dümdüz gidin', en: 'Go straight ahead' },
        example: 'Bu caddeden iki dakika dümdüz gidin.',
        exampleTranslation: { tr: 'Bu caddeden iki dakika dümdüz gidin.', en: 'Go straight down this avenue for two minutes.' },
        partOfSpeech: { tr: 'Yön', en: 'Direction' },
        matchTokens: ['dümdüz', 'düz'],
      },
      {
        id: 'tr-u3-v3',
        phrase: 'Sola / sağa dönün',
        transliteration: 'so-la / sa-ğa dö-nün',
        translation: { tr: 'Sola / sağa dönün', en: 'Turn left / right' },
        example: 'Eczaneden sonra sağa dönün, hemen karşınızda.',
        exampleTranslation: { tr: 'Eczaneden sonra sağa dönün, hemen karşınızda.', en: 'Turn right after the pharmacy, it is right across from you.' },
        partOfSpeech: { tr: 'Yön', en: 'Direction' },
        matchTokens: ['sola', 'sağa', 'dön'],
      },
      {
        id: 'tr-u3-v4',
        phrase: 'Vapurla / metroyla',
        transliteration: 'va-pur-la / met-roy-la',
        translation: { tr: 'Vapurla / metroyla', en: 'By ferry / by metro' },
        example: 'Karaköy’den Kadıköy’e vapurla geçeceğim.',
        exampleTranslation: { tr: 'Karaköy’den Kadıköy’e vapurla geçeceğim.', en: 'I will cross from Karaköy to Kadıköy by ferry.' },
        partOfSpeech: { tr: 'Ulaşım', en: 'Transit' },
        matchTokens: ['vapur', 'metro', 'otobüs'],
      },
      {
        id: 'tr-u3-v5',
        phrase: 'Buluşalım mı?',
        transliteration: 'bu-lu-şa-lım mı',
        translation: { tr: 'Buluşalım mı?', en: 'Shall we meet?' },
        example: 'Yarın akşam sahilde buluşalım mı?',
        exampleTranslation: { tr: 'Yarın akşam sahilde buluşalım mı?', en: 'Shall we meet by the waterfront tomorrow evening?' },
        partOfSpeech: { tr: 'Plan', en: 'Plan' },
        matchTokens: ['buluşalım', 'buluşacağız', 'yarın'],
      },
      {
        id: 'tr-u3-v6',
        phrase: 'Hafta sonu müsait misin?',
        transliteration: 'haf-ta so-nu mü-sa-it mi-sin',
        translation: { tr: 'Hafta sonu müsait misin?', en: 'Are you free this weekend?' },
        example: 'Hafta sonu müsait misin? Müzeye gidebiliriz.',
        exampleTranslation: { tr: 'Hafta sonu müsait misin? Müzeye gidebiliriz.', en: 'Are you free this weekend? We could visit the museum.' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['hafta sonu', 'müsait'],
      },
    ],
    dialogue: {
      setting: { tr: 'İstanbul’da hafta sonu planı', en: 'Planning a weekend ferry outing in Istanbul' },
      lines: [
        {
          speaker: 'Can',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Hafta sonu müsait misin? Cumartesi Kadıköy’de buluşalım mı?',
          translation: { tr: 'Hafta sonu müsait misin? Cumartesi Kadıköy’de buluşalım mı?', en: 'Are you free this weekend? Shall we meet in Kadıköy on Saturday?' },
        },
        {
          speaker: 'Anna',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Harika olur! Saat ikide vapur iskelesine vapurla geleceğim.',
          translation: { tr: 'Harika olur! Saat ikide vapur iskelesine vapurla geleceğim.', en: 'That sounds great! I will come to the ferry pier by ferry at two.' },
        },
        {
          speaker: 'Can',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Süper. İskeleden sonra buluşacağımız kafeye beş dakika dümdüz yürüyeceğiz.',
          translation: { tr: 'Süper. İskeleden sonra buluşacağımız kafeye beş dakika dümdüz yürüyeceğiz.', en: 'Super. From the pier we will walk five minutes straight to the café.' },
        },
        {
          speaker: 'Anna',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Tamamdır, cumartesi görüşürüz!',
          translation: { tr: 'Tamamdır, cumartesi görüşürüz!', en: 'Sounds good, see you Saturday!' },
        },
      ],
    },
    quiz: [
      {
        id: 'tr-u3-q1',
        type: 'multiple-choice',
        prompt: {
          tr: '"gitmek" fiilinin 1. tekil şahıs gelecek zaman çekimi hangisidir?',
          en: 'What is the 1st-person singular future form of "gitmek" (to go)?',
        },
        options: ['gitacağım', 'gideceğim', 'gidiyorum', 'gittim'],
        correctAnswer: 'gideceğim',
        explanation: {
          tr: '"git-" ince ünlülü olduğu için "-ecek" alır; hem t→d hem k→ğ yumuşaması gerçekleşir: gideceğim.',
          en: '"git-" takes front-vowel "-ecek" and softens both t→d and k→ğ: gideceğim.',
        },
      },
      {
        id: 'tr-u3-q2',
        type: 'fill-blank',
        prompt: {
          tr: '"How do I get to the museum?" sorusunu tamamla:',
          en: 'Complete "How do I get to the museum?":',
        },
        contextSentence: 'Müzeye ___ giderim?',
        correctAnswer: 'nasıl',
        explanation: {
          tr: '"nasıl giderim?" yol tarifi sormanın temel kalıbıdır.',
          en: '"nasıl giderim?" is the core phrase for asking directions.',
        },
      },
      {
        id: 'tr-u3-q3',
        type: 'sentence-builder',
        prompt: {
          tr: '"Yarın saat üçte buluşalım mı?" cümlesini kur:',
          en: 'Build "Shall we meet tomorrow at three?"',
        },
        tiles: ['üçte', 'Yarın', 'mı?', 'saat', 'buluşalım'],
        correctAnswer: 'Yarın saat üçte buluşalım mı?',
        explanation: {
          tr: 'Zaman (Yarın saat üçte) + öneri fiili (buluşalım) + soru eki (mı?).',
          en: 'Time phrase (Yarın saat üçte) + optative verb (buluşalım) + question particle (mı?).',
        },
      },
      {
        id: 'tr-u3-q4',
        type: 'multiple-choice',
        prompt: {
          tr: '"By ferry" anlamına gelen Türkçe ifade hangisidir?',
          en: 'Which Turkish form means "by ferry"?',
        },
        options: ['vapurda', 'vapurla', 'vapurdan', 'vapura'],
        correctAnswer: 'vapurla',
        explanation: {
          tr: '"vapur + ile" birleşerek "vapurla" (by ferry) olur.',
          en: '"vapur + ile" merges into "vapurla" (by ferry).',
        },
      },
      {
        id: 'tr-u3-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"Go straight ahead" ifadesindeki eksik kelimeyi yaz:',
          en: 'Fill in the word for "straight ahead":',
        },
        contextSentence: '___ gidin, sonra sola dönün.',
        correctAnswer: 'Dümdüz',
        acceptableAnswers: ['Dümdüz', 'dümdüz', 'Düz', 'düz'],
        explanation: {
          tr: '"Dümdüz gidin" yol tarifinde en yaygın ifadedir.',
          en: '"Dümdüz gidin" means go straight ahead.',
        },
      },
    ],
    writingPrompt: {
      tr: 'Hafta sonu için Türkçe bir buluşma planı yaz: nereye, hangi ulaşım aracıyla ve saat kaçta gideceğini anlat (2–3 cümle).',
      en: 'Write a Turkish weekend plan: mention where you will go, by what transit, and at what time (2–3 sentences).',
    },
    mission: {
      title: { tr: 'İstanbul Ulaşım & Plan Görevi', en: 'Istanbul Transit & Plans Mission' },
      instruction: {
        tr: 'Can ile hafta sonu planı yaparken en az 3 hedef kalıbı kullan:',
        en: 'Use at least 3 target phrases while planning a weekend outing with Can:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'nasıl giderim', tokens: ['nasıl giderim', 'nerede'] },
        { label: 'dümdüz / sola / sağa', tokens: ['dümdüz', 'düz', 'sola', 'sağa'] },
        { label: 'vapurla / metroyla', tokens: ['vapur', 'metro', 'otobüs'] },
        { label: 'buluşalım / müsait', tokens: ['buluşalım', 'müsait', 'hafta sonu'] },
      ],
    },
  },
];
