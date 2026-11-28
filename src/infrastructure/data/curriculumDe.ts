import type { Unit } from '../../domain/types/language';

export const GERMAN_UNITS: Unit[] = [
  {
    id: 'de-u1',
    lang: 'de',
    order: 1,
    level: 'A1',
    title: {
      tr: 'Tanışma, Selamlaşma & V2 Cümle Yapısı',
      en: 'Greetings, Introductions & V2 Word Order',
    },
    subtitle: {
      tr: 'Günlük selamlaşmalar, "du / Sie" ayrımı ve Almancada fiilin ikinci sırada olma kuralı.',
      en: 'Everyday greetings, informal vs. formal address, and the German verb-second rule.',
    },
    estimatedMinutes: 12,
    grammar: {
      title: { tr: 'V2 Fiil Kuralı ve du / Sie Ayrımı', en: 'The V2 Verb Rule & du / Sie' },
      summary: {
        tr: 'Almanca düz cümlelerde çekimli fiil her zaman 2. ögedir. Tanımadığın kişilerle "Sie", arkadaşlarla "du" kullanılır.',
        en: 'In German main clauses, the conjugated verb always takes position 2. Use "Sie" for polite/formal address and "du" with peers.',
      },
      points: [
        {
          heading: { tr: 'Çekimli Fiil Daima 2. Sırada (V2)', en: 'Conjugated Verb Always in Position 2' },
          explanation: {
            tr: 'Cümle özneyle ya da zaman/yer zarfıyla başlasa da fiil ikinci sırada kalır; özne fiilden hemen sonraya geçer.',
            en: 'Even if a sentence begins with a time or place word, the verb stays in position 2 and the subject moves right after it.',
          },
          formula: '[Öge 1] + [Fiil] + [Özne / Diğer Ögeler]',
          examples: [
            {
              target: 'Ich komme aus Istanbul.',
              translation: { tr: 'İstanbul’dan geliyorum.', en: 'I come from Istanbul.' },
            },
            {
              target: 'Heute lerne ich Deutsch.',
              translation: { tr: 'Bugün Almanca öğreniyorum.', en: 'Today I am learning German.' },
            },
          ],
        },
        {
          heading: { tr: 'Resmi "Sie" ve Samimi "du"', en: 'Formal "Sie" vs. Informal "du"' },
          explanation: {
            tr: 'Resmi "Sie" daima büyük harfle yazılır ve fiil mastar (-en) formunda çekimlenir.',
            en: 'Formal "Sie" is always capitalized and takes the infinitive (-en) verb ending.',
          },
          formula: 'Wie heißen Sie? (Resmi) · Wie heißt du? (Samimi)',
          examples: [
            {
              target: 'Guten Tag! Wie heißen Sie?',
              translation: { tr: 'İyi günler! Adınız nedir?', en: 'Good day! What is your name?' },
            },
            {
              target: 'Hallo! Woher kommst du?',
              translation: { tr: 'Merhaba! Nerelisin?', en: 'Hi! Where are you from?' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'de-u1-v1',
        phrase: 'Guten Tag',
        transliteration: 'gu-ten tak',
        translation: { tr: 'İyi günler', en: 'Good day / Hello' },
        example: 'Guten Tag, Frau Weber! Wie geht es Ihnen?',
        exampleTranslation: { tr: 'İyi günler Bayan Weber! Nasılsınız?', en: 'Good day, Ms. Weber! How are you?' },
        partOfSpeech: { tr: 'Selamlaşma', en: 'Greeting' },
        matchTokens: ['guten tag', 'guten morgen', 'hallo'],
      },
      {
        id: 'de-u1-v2',
        phrase: 'Ich heiße …',
        transliteration: 'ih hay-se',
        translation: { tr: 'Benim adım …', en: 'My name is …' },
        example: 'Hallo, ich heiße Deniz und wohne in Ankara.',
        exampleTranslation: { tr: 'Merhaba, adım Deniz ve Ankara’da yaşıyorum.', en: 'Hi, my name is Deniz and I live in Ankara.' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['ich heisse', 'heisse', 'mein name'],
      },
      {
        id: 'de-u1-v3',
        phrase: 'Woher kommst du?',
        transliteration: 'vo-her komst du',
        translation: { tr: 'Nerelisin?', en: 'Where are you from?' },
        example: 'Schön, dich kennenzulernen! Woher kommst du?',
        exampleTranslation: { tr: 'Tanıştığımıza memnun oldum! Nerelisin?', en: 'Nice to meet you! Where are you from?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['woher', 'kommst', 'kommen'],
      },
      {
        id: 'de-u1-v4',
        phrase: 'Ich komme aus …',
        transliteration: 'ih kom-me aus',
        translation: { tr: '…’dan geliyorum', en: 'I am from …' },
        example: 'Ich komme aus der Türkei, aber ich arbeite in Berlin.',
        exampleTranslation: { tr: 'Türkiye’den geliyorum ama Berlin’de çalışıyorum.', en: 'I am from Turkey, but I work in Berlin.' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['ich komme aus', 'komme aus'],
      },
      {
        id: 'de-u1-v5',
        phrase: 'Freut mich!',
        transliteration: 'froyt mih',
        translation: { tr: 'Memnun oldum!', en: 'Nice to meet you!' },
        example: 'Du bist also Lukas? Freut mich sehr!',
        exampleTranslation: { tr: 'Demek Lukas sensin? Çok memnun oldum!', en: 'So you are Lukas? Very nice to meet you!' },
        partOfSpeech: { tr: 'İfade', en: 'Phrase' },
        matchTokens: ['freut mich', 'kennenzulernen'],
      },
      {
        id: 'de-u1-v6',
        phrase: 'Wie geht es dir?',
        transliteration: 'vi geyt es dir',
        translation: { tr: 'Nasılsın?', en: 'How are you?' },
        example: 'Hallo! Wie geht es dir heute?',
        exampleTranslation: { tr: 'Merhaba! Bugün nasılsın?', en: 'Hi! How are you today?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['wie geht', 'mir geht'],
      },
    ],
    dialogue: {
      setting: {
        tr: 'Berlin’de bir dil değişim buluşmasında ilk tanışma',
        en: 'First introduction at a language exchange meetup in Berlin',
      },
      lines: [
        {
          speaker: 'Lukas',
          role: { tr: 'Berlinli Öğrenci', en: 'Berlin Local' },
          text: 'Hallo! Ist dieser Platz noch frei? Ich heiße Lukas.',
          translation: { tr: 'Merhaba! Bu yer hâlâ boş mu? Benim adım Lukas.', en: 'Hi! Is this seat still free? My name is Lukas.' },
        },
        {
          speaker: 'Selin',
          role: { tr: 'Yeni Katılımcı', en: 'Newcomer' },
          text: 'Ja, gern! Ich heiße Selin. Freut mich!',
          translation: { tr: 'Evet, tabii! Benim adım Selin. Memnun oldum!', en: 'Yes, gladly! My name is Selin. Nice to meet you!' },
        },
        {
          speaker: 'Lukas',
          role: { tr: 'Berlinli Öğrenci', en: 'Berlin Local' },
          text: 'Freut mich auch, Selin. Woher kommst du?',
          translation: { tr: 'Ben de memnun oldum Selin. Nerelisin?', en: 'Nice to meet you too, Selin. Where are you from?' },
        },
        {
          speaker: 'Selin',
          role: { tr: 'Yeni Katılımcı', en: 'Newcomer' },
          text: 'Ich komme aus İzmir. Heute lerne ich seit zwei Monaten Deutsch.',
          translation: { tr: 'İzmir’den geliyorum. İki aydır Almanca öğreniyorum.', en: 'I am from Izmir. I have been learning German for two months.' },
        },
        {
          speaker: 'Lukas',
          role: { tr: 'Berlinli Öğrenci', en: 'Berlin Local' },
          text: 'Super! Dein Deutsch ist schon wirklich klar.',
          translation: { tr: 'Harika! Almancan şimdiden çok anlaşılır.', en: 'Great! Your German is already really clear.' },
        },
      ],
    },
    quiz: [
      {
        id: 'de-u1-q1',
        type: 'multiple-choice',
        prompt: {
          tr: 'V2 kuralına göre aşağıdaki cümlelerden hangisi doğrudur?',
          en: 'According to the V2 rule, which sentence is grammatically correct?',
        },
        options: [
          'Heute ich lerne Deutsch.',
          'Heute lerne ich Deutsch.',
          'Heute Deutsch lerne ich.',
          'Lerne heute ich Deutsch.',
        ],
        correctAnswer: 'Heute lerne ich Deutsch.',
        explanation: {
          tr: '"Heute" 1. öge olduğunda çekimli fiil ("lerne") 2. sırada kalır ve özne ("ich") hemen sonraya gelir.',
          en: 'When "Heute" is in position 1, the conjugated verb ("lerne") stays in position 2 and the subject ("ich") follows it.',
        },
      },
      {
        id: 'de-u1-q2',
        type: 'fill-blank',
        prompt: {
          tr: 'Boşluğu doğru fiil çekimiyle doldur ("kommen"):',
          en: 'Fill in the blank with the right form of "kommen":',
        },
        contextSentence: 'Ich ___ aus der Türkei.',
        correctAnswer: 'komme',
        explanation: {
          tr: '"Ich" öznesi için şimdiki zamanda düzenli fiiller "-e" eki alır: kommen → komme.',
          en: 'For "ich", regular verbs take the "-e" ending in present tense: kommen → komme.',
        },
      },
      {
        id: 'de-u1-q3',
        type: 'multiple-choice',
        prompt: {
          tr: 'Yeni tanıştığın bir iş arkadaşının adını resmi olarak nasıl sorarsın?',
          en: 'How do you formally ask a new colleague for their name?',
        },
        options: ['Wie heißt du?', 'Wie heißen Sie?', 'Woher bist du?', 'Was machst du?'],
        correctAnswer: 'Wie heißen Sie?',
        explanation: {
          tr: 'Resmi hitapta büyük harfli "Sie" ve "-en" çekimi ("heißen") kullanılır.',
          en: 'Formal address uses capitalized "Sie" with the "-en" verb ending ("heißen").',
        },
      },
      {
        id: 'de-u1-q4',
        type: 'sentence-builder',
        prompt: {
          tr: 'Kelimeleri sıraya dizerek "Benim adım Lukas ve Berlin’den geliyorum." cümlesini kur:',
          en: 'Arrange the tiles to form "My name is Lukas and I come from Berlin."',
        },
        tiles: ['komme', 'Lukas', 'heiße', 'aus', 'Ich', 'und', 'Berlin.'],
        correctAnswer: 'Ich heiße Lukas und komme aus Berlin.',
        explanation: {
          tr: 'Özne + fiil (Ich heiße Lukas) ardından "und" ile ikinci fiil (komme aus Berlin) gelir.',
          en: 'Subject + verb (Ich heiße Lukas) followed by "und" and the second verb phrase (komme aus Berlin).',
        },
      },
      {
        id: 'de-u1-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"Memnun oldum!" anlamındaki kalıbı tamamla:',
          en: 'Complete the phrase meaning "Nice to meet you!":',
        },
        contextSentence: '___ mich!',
        correctAnswer: 'Freut',
        acceptableAnswers: ['freut', 'Freut'],
        explanation: {
          tr: '"Freut mich!" (Es freut mich) günlük Almancada en yaygın tanışma ifadesidir.',
          en: '"Freut mich!" (short for Es freut mich) is the standard everyday way to say nice to meet you.',
        },
      },
    ],
    writingPrompt: {
      tr: 'Kendini 2–3 cümleyle Almanca tanıt: adını, geldiğin şehri ve neden Almanca öğrendiğini yaz.',
      en: 'Introduce yourself in 2–3 sentences in German: state your name, city, and why you are learning German.',
    },
    mission: {
      title: { tr: 'Tanışma Görevi', en: 'Introduction Mission' },
      instruction: {
        tr: 'Lukas ile en az 3 mesajlık tanışma sohbetinde şu 4 kalıptan en az 3 tanesini kullan:',
        en: 'Use at least 3 of these 4 expressions in a 3+ message introduction chat with Lukas:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'Guten Tag / Hallo', tokens: ['guten tag', 'guten morgen', 'hallo'] },
        { label: 'Ich heiße …', tokens: ['ich heisse', 'heisse', 'mein name'] },
        { label: 'Ich komme aus …', tokens: ['komme aus', 'ich komme'] },
        { label: 'Freut mich / Wie geht’s', tokens: ['freut mich', 'wie geht'] },
      ],
    },
  },
  {
    id: 'de-u2',
    lang: 'de',
    order: 2,
    level: 'A2',
    title: {
      tr: 'Kafe, Restoran & Akkusativ Sipariş Kalıpları',
      en: 'Café, Restaurant & Accusative Ordering',
    },
    subtitle: {
      tr: 'der/die/das artikelleri, "Ich möchte" ile nazik sipariş ve hesap isteme.',
      en: 'Noun genders (der/die/das), polite requests with "Ich möchte", and asking for the bill.',
    },
    estimatedMinutes: 14,
    grammar: {
      title: { tr: 'der / die / das ve Akkusativ Değişimi', en: 'der / die / das & Accusative Shift' },
      summary: {
        tr: 'Sipariş verirken nesne Akkusativ (belirtme hâli) olur. Sadece eril (der) kelimeler değişir: der → den, ein → einen.',
        en: 'When ordering something, the item takes the Accusative case. Only masculine (der) nouns change: der → den, ein → einen.',
      },
      points: [
        {
          heading: { tr: 'Sadece Eril (der) Değişir', en: 'Only Masculine (der) Changes' },
          explanation: {
            tr: '"der Kaffee" → "einen Kaffee", ancak "die Tasse" ("eine Tasse") ve "das Wasser" ("ein Wasser") aynı kalır.',
            en: '"der Kaffee" becomes "einen Kaffee", whereas feminine ("eine Tasse") and neuter ("ein Wasser") stay unchanged.',
          },
          formula: 'der → einen · die → eine · das → ein',
          examples: [
            {
              target: 'Ich möchte einen Kaffee mit Hafermilch, bitte.',
              translation: { tr: 'Yulaf sütlü bir kahve istiyorum, lütfen.', en: 'I would like a coffee with oat milk, please.' },
            },
            {
              target: 'Ich nehme ein Glas Wasser und eine Brezel.',
              translation: { tr: 'Bir bardak su ve bir brezel alıyorum.', en: 'I will take a glass of water and a pretzel.' },
            },
          ],
        },
        {
          heading: { tr: 'Nazik Sipariş ve Ödeme', en: 'Polite Requests & Paying' },
          explanation: {
            tr: '"Ich will" fazla sert duyulur; kafede daima "Ich möchte" veya "Ich hätte gern" kullan.',
            en: 'Avoid "Ich will" in cafés as it sounds blunt; always prefer "Ich möchte" or "Ich hätte gern".',
          },
          formula: 'Ich hätte gern + [Akkusativ] · Zahlen, bitte!',
          examples: [
            {
              target: 'Die Rechnung, bitte. Kann ich mit Karte zahlen?',
              translation: { tr: 'Hesap lütfen. Kartla ödeyebilir miyim?', en: 'The bill, please. Can I pay by card?' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'de-u2-v1',
        phrase: 'Ich möchte …',
        transliteration: 'ih möh-te',
        translation: { tr: '… istiyorum / arzu ederim', en: 'I would like …' },
        example: 'Ich möchte einen Cappuccino, bitte.',
        exampleTranslation: { tr: 'Bir kapuçino istiyorum, lütfen.', en: 'I would like a cappuccino, please.' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['ich möchte', 'möchte', 'hätte gern'],
      },
      {
        id: 'de-u2-v2',
        phrase: 'einen Kaffee',
        transliteration: 'ay-nen ka-fe',
        translation: { tr: 'bir kahve (Akkusativ)', en: 'a coffee (accusative)' },
        example: 'Haben Sie einen Kaffee ohne Zucker?',
        exampleTranslation: { tr: 'Şekersiz bir kahveniz var mı?', en: 'Do you have a coffee without sugar?' },
        partOfSpeech: { tr: 'İsim (der)', en: 'Noun (der)' },
        matchTokens: ['einen kaffee', 'kaffee', 'tee'],
      },
      {
        id: 'de-u2-v3',
        phrase: 'Die Speisekarte',
        transliteration: 'di şpay-ze-kar-te',
        translation: { tr: 'Menü', en: 'The menu' },
        example: 'Könnte ich bitte die Speisekarte haben?',
        exampleTranslation: { tr: 'Menüyü alabilir miyim lütfen?', en: 'Could I have the menu please?' },
        partOfSpeech: { tr: 'İsim (die)', en: 'Noun (die)' },
        matchTokens: ['speisekarte', 'karte'],
      },
      {
        id: 'de-u2-v4',
        phrase: 'Die Rechnung, bitte',
        transliteration: 'di reh-nung bi-te',
        translation: { tr: 'Hesap, lütfen', en: 'The bill, please' },
        example: 'Entschuldigung, die Rechnung, bitte!',
        exampleTranslation: { tr: 'Affedersiniz, hesap lütfen!', en: 'Excuse me, the bill please!' },
        partOfSpeech: { tr: 'Kalıp', en: 'Expression' },
        matchTokens: ['rechnung', 'zahlen'],
      },
      {
        id: 'de-u2-v5',
        phrase: 'Mit Karte zahlen',
        transliteration: 'mit kar-te tsa-len',
        translation: { tr: 'Kartla ödemek', en: 'To pay by card' },
        example: 'Kann ich hier mit Karte zahlen?',
        exampleTranslation: { tr: 'Burada kartla ödeyebilir miyim?', en: 'Can I pay by card here?' },
        partOfSpeech: { tr: 'Fiil Kalıbı', en: 'Verb Phrase' },
        matchTokens: ['mit karte', 'zahlen', 'bar'],
      },
      {
        id: 'de-u2-v6',
        phrase: 'Zum Mitnehmen',
        transliteration: 'tsum mit-ney-men',
        translation: { tr: 'Paket / Al-götür', en: 'To go / Takeaway' },
        example: 'Einen Filterkaffee zum Mitnehmen, bitte.',
        exampleTranslation: { tr: 'Paket olarak bir filtre kahve, lütfen.', en: 'A filter coffee to go, please.' },
        partOfSpeech: { tr: 'İfade', en: 'Phrase' },
        matchTokens: ['mitnehmen', 'hier trinken'],
      },
    ],
    dialogue: {
      setting: { tr: 'Kreuzberg’de küçük bir mahalle kafesi', en: 'A small neighborhood café in Kreuzberg' },
      lines: [
        {
          speaker: 'Barista',
          role: { tr: 'Kafe Çalışanı', en: 'Barista' },
          text: 'Guten Morgen! Was möchten Sie bestellen?',
          translation: { tr: 'Günaydın! Ne sipariş etmek istersiniz?', en: 'Good morning! What would you like to order?' },
        },
        {
          speaker: 'Mert',
          role: { tr: 'Müşteri', en: 'Customer' },
          text: 'Ich möchte einen Kaffee und ein Käsebrötchen, bitte.',
          translation: { tr: 'Bir kahve ve bir peynirli sandviç istiyorum, lütfen.', en: 'I would like a coffee and a cheese roll, please.' },
        },
        {
          speaker: 'Barista',
          role: { tr: 'Kafe Çalışanı', en: 'Barista' },
          text: 'Gern! Zum Hiertrinken oder zum Mitnehmen?',
          translation: { tr: 'Memnuniyetle! Burada mı içeceksiniz yoksa paket mi?', en: 'Gladly! For here or to go?' },
        },
        {
          speaker: 'Mert',
          role: { tr: 'Müşteri', en: 'Customer' },
          text: 'Zum Hiertrinken, danke. Kann ich direkt mit Karte zahlen?',
          translation: { tr: 'Burada içeceğim, teşekkürler. Şimdi kartla ödeyebilir miyim?', en: 'For here, thanks. Can I pay by card right away?' },
        },
        {
          speaker: 'Barista',
          role: { tr: 'Kafe Çalışanı', en: 'Barista' },
          text: 'Ja, natürlich. Das macht zusammen sechs Euro fünfzig.',
          translation: { tr: 'Evet, elbette. Toplam altı euro elli sent ediyor.', en: 'Yes, of course. That comes to six euros fifty altogether.' },
        },
      ],
    },
    quiz: [
      {
        id: 'de-u2-q1',
        type: 'multiple-choice',
        prompt: {
          tr: '"der Tee" kelimesiyle doğru Akkusativ sipariş hangisidir?',
          en: 'Which is the correct Accusative order using "der Tee"?',
        },
        options: [
          'Ich möchte ein Tee, bitte.',
          'Ich möchte eine Tee, bitte.',
          'Ich möchte einen Tee, bitte.',
          'Ich möchte der Tee, bitte.',
        ],
        correctAnswer: 'Ich möchte einen Tee, bitte.',
        explanation: {
          tr: '"der Tee" eril olduğu için Akkusativ hâlinde "einen Tee" olur.',
          en: 'Because "der Tee" is masculine, it changes to "einen Tee" in the Accusative case.',
        },
      },
      {
        id: 'de-u2-q2',
        type: 'fill-blank',
        prompt: {
          tr: '"Hesap, lütfen." ifadesindeki eksik kelimeyi yaz:',
          en: 'Fill in the missing word for "The bill, please.":',
        },
        contextSentence: 'Die ___, bitte!',
        correctAnswer: 'Rechnung',
        acceptableAnswers: ['Rechnung', 'rechnung'],
        explanation: {
          tr: '"die Rechnung" hesap/fatura demektir ve Almancada tüm isimler büyük harfle başlar.',
          en: '"die Rechnung" means the bill, and all German nouns are capitalized.',
        },
      },
      {
        id: 'de-u2-q3',
        type: 'sentence-builder',
        prompt: {
          tr: 'Kelimeleri birleştirerek "Kartla ödeyebilir miyim?" sorusunu kur:',
          en: 'Build the question "Can I pay by card?"',
        },
        tiles: ['mit', 'Kann', 'zahlen?', 'Karte', 'ich'],
        correctAnswer: 'Kann ich mit Karte zahlen?',
        explanation: {
          tr: 'Evet/hayır sorularında modal fiil ("Kann") başa, mastar fiil ("zahlen") en sona gider.',
          en: 'In yes/no questions, the modal verb ("Kann") comes first and the infinitive ("zahlen") goes to the end.',
        },
      },
      {
        id: 'de-u2-q4',
        type: 'multiple-choice',
        prompt: {
          tr: '"das Wasser" kelimesiyle doğru cümle hangisidir?',
          en: 'Which sentence is correct with "das Wasser"?',
        },
        options: [
          'Ich nehme einen Wasser.',
          'Ich nehme ein Wasser.',
          'Ich nehme eine Wasser.',
          'Ich nehme den Wasser.',
        ],
        correctAnswer: 'Ich nehme ein Wasser.',
        explanation: {
          tr: 'Nötr ("das") isimler Akkusativ hâlinde değişmez: ein Wasser.',
          en: 'Neuter ("das") nouns stay unchanged in the Accusative case: ein Wasser.',
        },
      },
      {
        id: 'de-u2-q5',
        type: 'fill-blank',
        prompt: {
          tr: 'Kafede nazikçe "Bir kahve istiyorum" demek için fiili tamamla:',
          en: 'Complete the polite verb for "I would like a coffee":',
        },
        contextSentence: 'Ich ___ einen Kaffee, bitte.',
        correctAnswer: 'möchte',
        acceptableAnswers: ['möchte', 'moechte', 'nehme'],
        explanation: {
          tr: '"Ich möchte" nazik sipariş vermenin en doğal yoludur.',
          en: '"Ich möchte" is the most natural and polite way to order.',
        },
      },
    ],
    writingPrompt: {
      tr: 'Bir Berlin kafesinde içecek ve yiyecek sipariş et, ardından kartla ödeyip ödeyemeyeceğini sor (2–3 cümle).',
      en: 'Order a drink and snack in a Berlin café, then ask if you can pay by card (2–3 sentences).',
    },
    mission: {
      title: { tr: 'Kafe Sipariş Görevi', en: 'Café Order Mission' },
      instruction: {
        tr: 'Ünite 2 kalıplarından en az 3 tanesini kullanarak kafe diyaloğunu tamamla:',
        en: 'Use at least 3 vocabulary items from Unit 2 in a natural café dialogue:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'Ich möchte …', tokens: ['ich möchte', 'möchte', 'hätte gern'] },
        { label: 'einen Kaffee / Tee', tokens: ['einen kaffee', 'kaffee', 'tee'] },
        { label: 'Die Rechnung', tokens: ['rechnung'] },
        { label: 'mit Karte zahlen', tokens: ['mit karte', 'zahlen'] },
      ],
    },
  },
  {
    id: 'de-u3',
    lang: 'de',
    order: 3,
    level: 'B1',
    title: {
      tr: 'Şehirde Yön, Ulaşım & Plan Yapma',
      en: 'City Directions, Transport & Making Plans',
    },
    subtitle: {
      tr: 'Yön tarifi sorma, saat ifadeleri (um / am) ve hafta sonu planı kurma.',
      en: 'Asking for directions, time prepositions (um / am), and making weekend plans.',
    },
    estimatedMinutes: 15,
    grammar: {
      title: { tr: 'Zaman Edatları (um, am) ve Plan Kurma', en: 'Time Prepositions (um, am) & Future Plans' },
      summary: {
        tr: 'Saatler için "um", günler için "am" kullanılır. Yakın gelecek planları Almancada sıkça şimdiki zaman + zaman zarfıyla anlatılır.',
        en: 'Use "um" for clock times and "am" for days of the week. Near-future plans often use the present tense plus a time expression.',
      },
      points: [
        {
          heading: { tr: 'um (saat) ve am (gün)', en: 'um (time) vs. am (day)' },
          explanation: {
            tr: 'Buluşma ayarlarken saat ve günü netleştirmek için bu iki edat temeldir.',
            en: 'These two prepositions anchor almost every meeting arrangement.',
          },
          formula: 'am Samstag · um 18 Uhr · mit der U-Bahn',
          examples: [
            {
              target: 'Treffen wir uns am Samstag um 15 Uhr am Bahnhof?',
              translation: { tr: 'Cumartesi saat 15’te istasyonda buluşalım mı?', en: 'Shall we meet Saturday at 3 PM at the station?' },
            },
          ],
        },
        {
          heading: { tr: 'Yön ve Ulaşım Kalıpları', en: 'Directions & Transit Phrases' },
          explanation: {
            tr: '"Wie komme ich zu…?" (…’ya nasıl giderim?) sorusu şehir içinde en pratik kalıptır.',
            en: '"Wie komme ich zu…?" is the go-to question for navigating a German city.',
          },
          formula: 'geradeaus (düz) · links (sola) · rechts (sağa)',
          examples: [
            {
              target: 'Gehen Sie geradeaus und dann an der Ampel links.',
              translation: { tr: 'Düz gidin ve sonra trafik ışığından sola dönün.', en: 'Go straight ahead and then left at the traffic light.' },
            },
          ],
        },
      ],
    },
    vocab: [
      {
        id: 'de-u3-v1',
        phrase: 'Wie komme ich zum Bahnhof?',
        transliteration: 'vi kom-me ih tsum ban-hof',
        translation: { tr: 'İstasyona nasıl giderim?', en: 'How do I get to the station?' },
        example: 'Entschuldigung, wie komme ich zum Hauptbahnhof?',
        exampleTranslation: { tr: 'Affedersiniz, ana istasyona nasıl giderim?', en: 'Excuse me, how do I get to the main station?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['wie komme ich', 'bahnhof'],
      },
      {
        id: 'de-u3-v2',
        phrase: 'immer geradeaus',
        transliteration: 'im-mer ge-ra-de-aus',
        translation: { tr: 'hep düz ileri', en: 'straight ahead' },
        example: 'Gehen Sie zweihundert Meter immer geradeaus.',
        exampleTranslation: { tr: 'İki yüz metre hep düz yürüyün.', en: 'Walk straight ahead for two hundred meters.' },
        partOfSpeech: { tr: 'Yön', en: 'Direction' },
        matchTokens: ['geradeaus'],
      },
      {
        id: 'de-u3-v3',
        phrase: 'links / rechts abbiegen',
        transliteration: 'links / rehts ap-bi-gen',
        translation: { tr: 'sola / sağa dönmek', en: 'to turn left / right' },
        example: 'An der nächsten Kreuzung müssen wir rechts abbiegen.',
        exampleTranslation: { tr: 'Bir sonraki kavşakta sağa dönmemiz gerekiyor.', en: 'At the next intersection we need to turn right.' },
        partOfSpeech: { tr: 'Fiil', en: 'Verb' },
        matchTokens: ['links', 'rechts', 'abbiegen'],
      },
      {
        id: 'de-u3-v4',
        phrase: 'Treffen wir uns …?',
        transliteration: 'tre-fen vir uns',
        translation: { tr: '… buluşalım mı?', en: 'Shall we meet …?' },
        example: 'Treffen wir uns morgen um 18 Uhr im Park?',
        exampleTranslation: { tr: 'Yarın saat 18’de parkta buluşalım mı?', en: 'Shall we meet tomorrow at 6 PM in the park?' },
        partOfSpeech: { tr: 'Plan', en: 'Plan' },
        matchTokens: ['treffen', 'morgen', 'samstag'],
      },
      {
        id: 'de-u3-v5',
        phrase: 'mit der U-Bahn',
        transliteration: 'mit der u-ban',
        translation: { tr: 'metro ile', en: 'by subway' },
        example: 'Ich fahre mit der U-Bahn direkt ins Zentrum.',
        exampleTranslation: { tr: 'Metro ile doğrudan merkeze gidiyorum.', en: 'I am taking the subway straight downtown.' },
        partOfSpeech: { tr: 'Ulaşım', en: 'Transit' },
        matchTokens: ['u-bahn', 'bahn', 'bus'],
      },
      {
        id: 'de-u3-v6',
        phrase: 'Hast du am Wochenende Zeit?',
        transliteration: 'hast du am vo-hen-en-de tsayt',
        translation: { tr: 'Hafta sonu vaktin var mı?', en: 'Do you have time this weekend?' },
        example: 'Hast du am Wochenende Zeit für ein Museum?',
        exampleTranslation: { tr: 'Hafta sonu bir müze için vaktin var mı?', en: 'Do you have time for a museum this weekend?' },
        partOfSpeech: { tr: 'Soru', en: 'Question' },
        matchTokens: ['wochenende', 'zeit'],
      },
    ],
    dialogue: {
      setting: { tr: 'Hafta sonu buluşması planlama', en: 'Planning a weekend meetup' },
      lines: [
        {
          speaker: 'Lukas',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Hast du am Samstag Zeit? Wollen wir ins Museum gehen?',
          translation: { tr: 'Cumartesi vaktin var mı? Müzeye gidelim mi?', en: 'Do you have time on Saturday? Shall we go to the museum?' },
        },
        {
          speaker: 'Selin',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Ja, sehr gern! Treffen wir uns um 14 Uhr am Bahnhof?',
          translation: { tr: 'Evet, çok isterim! Saat 14’te istasyonda buluşalım mı?', en: 'Yes, I would love to! Shall we meet at 2 PM at the station?' },
        },
        {
          speaker: 'Lukas',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Perfekt. Ich fahre mit der U-Bahn bis Alexanderplatz.',
          translation: { tr: 'Harika. Alexanderplatz’a kadar metroyla geleceğim.', en: 'Perfect. I will take the subway to Alexanderplatz.' },
        },
        {
          speaker: 'Selin',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Wie komme ich von dort zum Museum? Ist es weit?',
          translation: { tr: 'Oradan müzeye nasıl gidilir? Uzak mı?', en: 'How do I get to the museum from there? Is it far?' },
        },
        {
          speaker: 'Lukas',
          role: { tr: 'Arkadaş', en: 'Friend' },
          text: 'Nein, wir gehen zehn Minuten geradeaus und dann links.',
          translation: { tr: 'Hayır, on dakika düz yürüyüp sonra sola döneceğiz.', en: 'No, we walk straight for ten minutes and then turn left.' },
        },
      ],
    },
    quiz: [
      {
        id: 'de-u3-q1',
        type: 'multiple-choice',
        prompt: {
          tr: 'Gün ve saat edatlarını doğru kullanan cümle hangisidir?',
          en: 'Which sentence uses the day and time prepositions accurately?',
        },
        options: [
          'Wir treffen uns um Samstag am 18 Uhr.',
          'Wir treffen uns am Samstag um 18 Uhr.',
          'Wir treffen uns in Samstag an 18 Uhr.',
          'Wir treffen uns bei Samstag zu 18 Uhr.',
        ],
        correctAnswer: 'Wir treffen uns am Samstag um 18 Uhr.',
        explanation: {
          tr: 'Günler için "am", saatler için "um" kullanılır.',
          en: 'Use "am" before days of the week and "um" before clock times.',
        },
      },
      {
        id: 'de-u3-q2',
        type: 'fill-blank',
        prompt: {
          tr: '"Düz ileri" anlamına gelen yön kelimesini yaz:',
          en: 'Type the direction word for "straight ahead":',
        },
        contextSentence: 'Gehen Sie immer ___.',
        correctAnswer: 'geradeaus',
        explanation: {
          tr: '"geradeaus" dümdüz ileri demektir.',
          en: '"geradeaus" means straight ahead.',
        },
      },
      {
        id: 'de-u3-q3',
        type: 'sentence-builder',
        prompt: {
          tr: '"İstasyona nasıl giderim?" sorusunu oluştur:',
          en: 'Build the question "How do I get to the station?"',
        },
        tiles: ['ich', 'Bahnhof?', 'komme', 'Wie', 'zum'],
        correctAnswer: 'Wie komme ich zum Bahnhof?',
        explanation: {
          tr: 'Soru kelimesi "Wie" + fiil "komme" + özne "ich" + "zum Bahnhof?".',
          en: 'Question word "Wie" + verb "komme" + subject "ich" + "zum Bahnhof?".',
        },
      },
      {
        id: 'de-u3-q4',
        type: 'multiple-choice',
        prompt: {
          tr: '"Metro ile gidiyorum." cümlesi hangisidir?',
          en: 'How do you say "I am going by subway."?',
        },
        options: [
          'Ich fahre mit die U-Bahn.',
          'Ich fahre mit der U-Bahn.',
          'Ich fahre mit das U-Bahn.',
          'Ich fahre mit den U-Bahn.',
        ],
        correctAnswer: 'Ich fahre mit der U-Bahn.',
        explanation: {
          tr: '"mit" edatı Dativ ister; "die U-Bahn" Dativ hâlinde "der U-Bahn" olur.',
          en: 'The preposition "mit" always triggers Dative; feminine "die" shifts to "der".',
        },
      },
      {
        id: 'de-u3-q5',
        type: 'fill-blank',
        prompt: {
          tr: '"Hafta sonu vaktin var mı?" sorusunu tamamla:',
          en: 'Complete "Do you have time on the weekend?":',
        },
        contextSentence: 'Hast du am Wochenende ___?',
        correctAnswer: 'Zeit',
        acceptableAnswers: ['Zeit', 'zeit'],
        explanation: {
          tr: '"Zeit haben" vakti olmak anlamına gelir.',
          en: '"Zeit haben" means to have time.',
        },
      },
    ],
    writingPrompt: {
      tr: 'Bir arkadaşınla hafta sonu buluşma planı yap: gün, saat, ulaşım aracı ve buluşma yerini yaz (2–3 cümle).',
      en: 'Plan a weekend meetup with a friend: include the day, time, transport, and place (2–3 sentences).',
    },
    mission: {
      title: { tr: 'Şehir & Plan Görevi', en: 'City & Plans Mission' },
      instruction: {
        tr: 'Lukas ile buluşma ve yol tarifi konuşmasında en az 3 hedef ifadeyi kullan:',
        en: 'Use at least 3 target expressions while making plans and asking directions with Lukas:',
      },
      minMessages: 3,
      targetWords: [
        { label: 'Wie komme ich …', tokens: ['wie komme ich', 'bahnhof'] },
        { label: 'geradeaus / links / rechts', tokens: ['geradeaus', 'links', 'rechts'] },
        { label: 'mit der U-Bahn', tokens: ['u-bahn', 'bahn', 'bus'] },
        { label: 'Treffen wir uns / Zeit', tokens: ['treffen', 'zeit', 'wochenende'] },
      ],
    },
  },
];
