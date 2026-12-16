export type QuestionKey = 'age' | 'level' | 'worry' | 'interests' | 'time';

export interface Option {
  id: string;
  label: string;
  note?: string;
}

export interface Question {
  key: QuestionKey;
  question: string;
  subtitle?: string;
  multi?: boolean;
  options: Option[];
}

// ─── Offer config ─────────────────────────────────────────────────────────
export const SEASON = {
  days: 90,
  // [ДАТА] — season start shown in the badge and the summary, e.g. '12 січня'.
  // While null the badge reads «СТАРТ СЕЗОНУ» and the summary says «найближчий набір».
  startLabel: null as string | null,
};

export const OFFER_LINE = '90 днів розмовних клубів у подарунок';

export const HERO = {
  title: 'Мамо, не пропусти!',
  subtitle: 'Відкриваємо 90-денний безкоштовний сезон розмовних клубів англійської для дітей',
  text: 'Дитина говорить у живих клубах з викладачем — без зубріння й нудних правил.',
  cta: 'Забронювати місце →',
  note: '5 коротких питань · підберемо клуби під дитину',
};

export const QUESTIONS: Question[] = [
  {
    key: 'age',
    question: 'Скільки років дитині?',
    options: [
      { id: '4-6', label: '4–6' },
      { id: '7-9', label: '7–9' },
      { id: '10-13', label: '10–13' },
      { id: '14-17', label: '14–17' },
    ],
  },
  {
    key: 'level',
    question: 'Як дитина зараз з англійською?',
    options: [
      { id: 'start', label: 'Тільки починає', note: 'Знає кілька слів або зовсім нічого' },
      { id: 'silent', label: 'Розуміє, але мовчить', note: 'Знає слова й правила, але соромиться говорити' },
      { id: 'simple', label: 'Говорить простими фразами', note: 'Може відповісти на прості питання' },
      { id: 'confident', label: 'Впевнено говорить', note: 'Хоче більше живої практики' },
    ],
  },
  {
    key: 'worry',
    question: 'Що вас турбує найбільше?',
    options: [
      { id: 'afraid', label: 'Боїться говорити' },
      { id: 'boring', label: 'Нудно вчити' },
      { id: 'grades', label: 'Оцінки в школі' },
      { id: 'practice', label: 'Нема практики' },
    ],
  },
  {
    key: 'interests',
    question: 'Що дитина любить?',
    subtitle: 'Підберемо теми клубів — можна кілька',
    multi: true,
    options: [
      { id: 'games', label: 'Ігри' },
      { id: 'movies', label: 'Мультики й кіно' },
      { id: 'sport', label: 'Спорт' },
      { id: 'music', label: 'Музика й творчість' },
      { id: 'animals', label: 'Тварини й природа' },
    ],
  },
  {
    key: 'time',
    question: 'Коли дитині зручно?',
    options: [
      { id: 'after-school', label: 'Після школи', note: '15:00–18:00' },
      { id: 'evening', label: 'Ввечері' },
      { id: 'weekend', label: 'Вихідні' },
    ],
  },
];

export const PRIVACY_URL = 'https://justschool.me/uk/privacy-policy';
export const REDIRECT_DELAY_MS = 2000;
