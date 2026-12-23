// Content for «Англійська як фітнес для мозку» (Free Product 40+).
// Wording rule: describe the experience («розминка для голови»), never medical effects or age.

export type Scale = 'memory' | 'attention' | 'associations';
export type IconName =
  | 'Apple' | 'Key' | 'BookOpen' | 'Armchair' | 'Clock' | 'Wheat'
  | 'Citrus' | 'DoorOpen' | 'Pen' | 'Table' | 'Watch' | 'Milk'
  | 'Umbrella' | 'Hammer' | 'Glasses' | 'Fish' | 'Sun' | 'Bike' | 'Cloud' | 'Moon'
  | 'Camera' | 'TreePine' | 'Coffee' | 'Car' | 'Cat' | 'Dog';

export const SCALES: Record<Scale, { label: string; color: string }> = {
  memory: { label: 'Памʼять', color: '#1F5F5B' },
  attention: { label: 'Увага', color: '#E8743B' },
  associations: { label: 'Асоціації', color: '#6B5BA8' },
};

export interface Word {
  en: string;
  uk: string;
  icon: IconName;
}

// Exercise 1: words to remember
export const MEMORY_WORDS: Word[] = [
  { en: 'apple', uk: 'яблуко', icon: 'Apple' },
  { en: 'key', uk: 'ключ', icon: 'Key' },
  { en: 'book', uk: 'книга', icon: 'BookOpen' },
  { en: 'chair', uk: 'стілець', icon: 'Armchair' },
  { en: 'clock', uk: 'годинник', icon: 'Clock' },
  { en: 'bread', uk: 'хліб', icon: 'Wheat' },
];
export const MEMORY_SECONDS = 12;

// Exercise 5: the same 6 words + 6 new ones
export const RECALL_DISTRACTORS: Word[] = [
  { en: 'lemon', uk: 'лимон', icon: 'Citrus' },
  { en: 'door', uk: 'двері', icon: 'DoorOpen' },
  { en: 'pen', uk: 'ручка', icon: 'Pen' },
  { en: 'table', uk: 'стіл', icon: 'Table' },
  { en: 'watch', uk: 'наручний годинник', icon: 'Watch' },
  { en: 'milk', uk: 'молоко', icon: 'Milk' },
];

// Exercise 2: «Колір чи слово?» — word written in another colour (on a dark card for contrast)
export const STROOP_COLORS = [
  { id: 'red', label: 'RED', ink: '#FF8A80' },
  { id: 'blue', label: 'BLUE', ink: '#8EC5FF' },
  { id: 'green', label: 'GREEN', ink: '#7FD8A0' },
  { id: 'yellow', label: 'YELLOW', ink: '#F7D774' },
] as const;
export type StroopColor = (typeof STROOP_COLORS)[number]['id'];
export const STROOP_ROUNDS: { word: StroopColor; ink: StroopColor }[] = [
  { word: 'red', ink: 'green' },
  { word: 'blue', ink: 'yellow' },
  { word: 'green', ink: 'red' },
  { word: 'yellow', ink: 'blue' },
  { word: 'blue', ink: 'red' },
  { word: 'red', ink: 'yellow' },
];

// Exercise 3: «Знайдіть звʼязок» — word + 3 pictures, then a mnemonic
export const ASSOCIATION_ROUNDS: { word: string; uk: string; options: IconName[]; answer: IconName; hint: string }[] = [
  {
    word: 'umbrella',
    uk: 'парасолька',
    options: ['Sun', 'Umbrella', 'Bike'],
    answer: 'Umbrella',
    hint: 'Umbrella звучить як «ам-брелла»: уявіть, як розкрита парасолька каже «ам!» і ковтає краплі дощу.',
  },
  {
    word: 'glasses',
    uk: 'окуляри',
    options: ['Glasses', 'Camera', 'Clock'],
    answer: 'Glasses',
    hint: 'Glasses — від glass, «скло». Окуляри — це два скельця на носі.',
  },
  {
    word: 'fish',
    uk: 'риба',
    options: ['Cat', 'Cloud', 'Fish'],
    answer: 'Fish',
    hint: 'Fish звучить як «фіш» — уявіть рибку, яка тихенько шипить «фіш-ш-ш» у воді.',
  },
  {
    word: 'hammer',
    uk: 'молоток',
    options: ['Hammer', 'Key', 'TreePine'],
    answer: 'Hammer',
    hint: 'Hammer — «хамер»: уявіть, як молоток голосно «хамить» цвяху: тук-тук!',
  },
];

// Exercise 4: «Продовжіть ряд»
export const SEQUENCE_ROUNDS: { items: string[]; options: string[]; answer: string; note: string }[] = [
  { items: ['Monday', 'Tuesday'], options: ['Friday', 'Wednesday', 'Sunday'], answer: 'Wednesday', note: 'Понеділок, вівторок… середа' },
  { items: ['January', 'March', 'May'], options: ['June', 'July', 'April'], answer: 'July', note: 'Кожен другий місяць: січень, березень, травень… липень' },
  { items: ['one', 'three', 'five'], options: ['seven', 'six', 'four'], answer: 'seven', note: 'Непарні числа: один, три, пʼять… сім' },
];

// Positive plaques shown after each exercise (never «неправильно»)
export const PRAISE = ['Добре! Слова вже в памʼяті', 'Чудова увага', 'Гарні асоціації', 'Логіка на місці', 'Розминку завершено'];

export const EXERCISE_TITLES = [
  'Запамʼятайте 6 слів',
  'Колір чи слово?',
  'Знайдіть звʼязок',
  'Продовжіть ряд',
  'Повернемося до слів',
];

export const LEVELS = ['З нуля', 'Трохи памʼятаю зі школи', 'Розумію, але не говорю', 'Говорю'];
export const MINUTES = ['5 хв', '10 хв', '15+ хв'];

export type Channel = 'viber' | 'telegram' | 'email';
export const CHANNELS: { id: Channel; label: string; note: string }[] = [
  { id: 'viber', label: 'Viber', note: 'Вправа щоранку в чаті' },
  { id: 'telegram', label: 'Telegram', note: 'Вправа щоранку в боті' },
  { id: 'email', label: 'Email', note: 'Лист із вправою щодня' },
];
export const CHANNEL_IN: Record<Channel, string> = { viber: 'Viber', telegram: 'Telegram', email: 'пошту' };

// ─── Landing ──────────────────────────────────────────────────────────────
export const HERO = {
  badge: 'Безкоштовно · 7 днів · 5 хвилин на день',
  title: 'Англійська як фітнес для мозку',
  subtitle: 'Короткі вправи на памʼять, увагу й асоціації — і нові англійські слова щодня. Як ранкова зарядка, тільки для голови.',
  cta: 'Пройти розминку — 3 хвилини →',
  skip: 'Отримати програму без розминки →',
};

export const WEEK = [
  { title: 'Розминка й перші слова', text: 'Знайомимося з форматом: 5 хвилин, кілька слів і вправа на увагу.' },
  { title: 'Памʼять на слова', text: 'Запамʼятовуємо групи слів через образи й історії.' },
  { title: 'Увага до деталей', text: 'Вправи на зосередженість і уважне читання.' },
  { title: 'Асоціації', text: 'Звʼязуємо нові слова з тим, що вже знаємо.' },
  { title: 'Слухаємо й повторюємо', text: 'Тренуємо слух і вимову на коротких фразах.' },
  { title: 'Логіка й ряди', text: 'Дні, місяці, числа — англійською й без поспіху.' },
  { title: 'Повторна розминка', text: 'Порівнюємо «було / стало» по трьох кільцях.' },
];

export const HOW = [
  { title: 'Розминка', text: '3 хвилини: пʼять коротких вправ і ваші три кільця.' },
  { title: 'Програма у Viber, Telegram або Email', text: 'Оберіть, куди надсилати щоденну вправу.' },
  { title: '5 хвилин на день', text: 'Одна вправа й кілька нових слів — у зручний для вас час.' },
];

export const FOR_WHOM = 'Для тих, хто хоче тримати голову в тонусі, повернутися до англійської зі школи або знайти нове хобі для себе.';

// [заповню] — FAQ answers
export const FAQ = [
  { q: 'Це справді безкоштовно?', a: '[Відповідь заповню]' },
  { q: 'Я зовсім не памʼятаю англійську — підійде?', a: '[Відповідь заповню]' },
  { q: 'Скільки часу на день?', a: '[Відповідь заповню]' },
  { q: 'Що буде після 7 днів?', a: '[Відповідь заповню]' },
];

export const DISCLAIMER = 'Це результат розминки, а не медичний тест.';
export const PRIVACY_URL = 'https://justschool.me/uk/privacy-policy';

// ─── Day pages /brain/day-1 … day-7 ──────────────────────────────────────
export type DayExercise = 'memory' | 'stroop' | 'association' | 'sequence';
export interface Day {
  title: string;
  intro: string;
  exercise: DayExercise;
  words: { en: string; uk: string }[];
  sayAloud: string;
}

export const DAYS: Day[] = [
  {
    title: 'Розминка й перші слова',
    intro: 'Сьогодні — знайомство з форматом. Одна вправа на увагу й шість слів для дому.',
    exercise: 'stroop',
    words: [
      { en: 'kitchen', uk: 'кухня' },
      { en: 'window', uk: 'вікно' },
      { en: 'cup of tea', uk: 'чашка чаю' },
      { en: 'good morning', uk: 'доброго ранку' },
      { en: 'I like it', uk: 'мені подобається' },
      { en: 'see you later', uk: 'до зустрічі' },
    ],
    sayAloud: 'Good morning! I like a cup of tea in the kitchen.',
  },
  // Days 2–6: placeholders — [заповню]
  ...[2, 3, 4, 5, 6].map((n) => ({
    title: `[Тема дня ${n}]`,
    intro: '[Короткий вступ до дня — заповню]',
    exercise: (['memory', 'association', 'sequence', 'stroop', 'memory'] as DayExercise[])[n - 2],
    words: Array.from({ length: 5 }, (_, i) => ({ en: `[word ${i + 1}]`, uk: `[переклад ${i + 1}]` })),
    sayAloud: '[Фраза, щоб сказати вголос]',
  })),
  {
    title: 'Повторна розминка',
    intro: 'Ті самі пʼять вправ, що й першого дня. Подивимося, як змінилися ваші кільця.',
    exercise: 'memory',
    words: Array.from({ length: 5 }, (_, i) => ({ en: `[word ${i + 1}]`, uk: `[переклад ${i + 1}]` })),
    sayAloud: '[Фраза, щоб сказати вголос]',
  },
];
