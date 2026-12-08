// Copy mirrors the eSputnik email «base_winter» (id 4831745).

export type Slot = 'morning' | 'day' | 'evening';

export const SLOTS: { id: Slot; title: string; note: string; color: 'red' | 'green' | 'blue' }[] = [
  { id: 'morning', title: 'Зранку', note: 'до роботи, з кавою', color: 'red' },
  { id: 'day', title: 'Вдень', note: 'в обідню перерву', color: 'green' },
  { id: 'evening', title: 'Ввечері', note: 'або на вихідних', color: 'blue' },
];

// Continuation of the email: no repeat of the letter, straight to «choose the time»
export const HERO = {
  badge: 'Зимове вікно · до 31 грудня',
  titleWithName: (name: string) => `${name}, ваш урок уже під ялинкою`,
  title: 'Ваш урок уже під ялинкою',
  subtitle: 'Залишилось обрати час. Три короткі кроки — і пункт «Нарешті заговорити англійською» отримає першу галочку.',
  cta: 'Обрати час уроку →',
  note: 'Безкоштовно · без картки · 50 хвилин онлайн',
};

export const HOW = [
  { title: 'Рівень і мета', text: 'Два питання, щоб викладач підготувався саме під вас.' },
  { title: 'Час уроку', text: 'Відкрийте подарунок: зранку, вдень чи ввечері.' },
  { title: 'Підтвердження', text: 'Перевірте контакти — у кабінеті оберете точну дату й годину.' },
];

export type QuizKey = 'level' | 'goal';
export const QUIZ: { key: QuizKey; question: string; options: { id: string; label: string; note?: string }[] }[] = [
  {
    key: 'level',
    question: 'Який у вас зараз рівень англійської?',
    options: [
      { id: 'zero', label: 'Нуль', note: 'Починаю з чистого аркуша' },
      { id: 'beginner', label: 'Початковий', note: 'Знаю базові слова й прості фрази' },
      { id: 'intermediate', label: 'Середній', note: 'Можу підтримати просту розмову' },
      { id: 'upper', label: 'Вище середнього', note: 'Говорю, але хочу вільніше' },
    ],
  },
  {
    key: 'goal',
    question: 'Навіщо вам англійська?',
    options: [
      { id: 'work', label: 'Робота' },
      { id: 'travel', label: 'Подорожі' },
      { id: 'relocate', label: 'Переїзд' },
      { id: 'speak', label: 'Просто нарешті заговорити' },
    ],
  },
];

export const LOADER_STAGES = ['Передаємо викладачу ваш рівень', 'Кладемо урок під ялинку'];

export const TIMELINE = [
  { t: "0'", title: 'Знайомство', text: 'Викладач розпитає, навіщо вам англійська: робота, подорожі, переїзд чи «просто нарешті заговорити».' },
  { t: "10'", title: 'Жива розмова', text: 'Говорите у своєму темпі, без оцінок. Помилки тут нормальна частина уроку.' },
  { t: "40'", title: 'Ваш рівень і план на 2027', text: 'Ви дізнаєтесь свій рівень і що саме варто підтягнути. План залишиться у вас, навіть якщо далі не навчатиметесь.' },
];

// Adult support channels. The email currently links to the KIDS bots (t.me/JustKidsBot,
// viber justkidssupport) — fill in the adult ones; while null, the FAQ shows text without links.
export const SUPPORT: { telegram: string | null; viber: string | null } = {
  telegram: null,
  viber: null,
};

export const FAQ = [
  { q: 'Це справді безкоштовно?', a: 'Так. Картка не потрібна, нічого не списується.' },
  { q: 'А якщо у святковій метушні щось зміниться?', a: 'support' }, // rendered with Telegram/Viber links
  { q: 'А якщо не сподобається?', a: "Нічого не втрачаєте, жодних зобов'язань після уроку." },
];

// [реальний відгук учня, що почав навчання взимку] — null hides the block
export const REVIEW: { text: string; author: string; meta: string } | null = null;

export const TIP = {
  word: "New Year's resolution",
  ipa: '/ˌnjuː jɪəz ˌrezəˈluːʃn/ · noun',
  meaning: 'Новорічна обіцянка: те, що ви вирішуєте почати або змінити з нового року.',
  example: "“My New Year's resolution? To stop putting off my English.”",
  exampleUk: 'Моя новорічна обіцянка? Перестати відкладати англійську.',
};

export const CONTACTS = {
  phone: '080 033 54 81',
  phoneHref: 'tel:+380800335481',
  socials: [
    { name: 'Facebook', href: 'https://www.facebook.com/JustSchoolUA' },
    { name: 'Instagram', href: 'https://www.instagram.com/just_school_ua/' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@justschoolua' },
  ],
};

export const PRIVACY_URL = 'https://justschool.me/uk/privacy-policy';
export const REDIRECT_DELAY_MS = 3000;

export const BANNER = {
  mp4: '/email-winter/banner.mp4',
  posterWebp: '/email-winter/banner-poster.webp',
  posterJpg: '/email-winter/banner-poster.jpg',
  w: 508,
  h: 337,
  alt: 'Зимовий вечір: блокнот «Plans for 2026», де обведено пункт English, какао і подарунки',
};
