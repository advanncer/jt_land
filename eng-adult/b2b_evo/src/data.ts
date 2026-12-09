export type StepType =
  | 'hero'
  | 'text_input'
  | 'phone_input'
  | 'email_input'
  | 'choice'
  | 'schedule'
  | 'choice_with_other'
  | 'multi'
  | 'loader'
  | 'lead_form';

export interface StepOption {
  label: string;
  value: string;
  desc?: string;
  emoji?: string;
}

export interface QuizStep {
  id: number;
  type: StepType;
  question?: string;
  subtitle?: string;
  title?: string;
  social_proof?: string;
  cta?: string;
  placeholder?: string;
  options?: StepOption[];
  days?: { label: string; value: string }[];
  timeSlots?: { label: string; value: string; time: string }[];
  points?: string[];
}

export const STEPS: QuizStep[] = [
  {
    id: 0,
    type: 'hero',
    title: 'Корпоративна програма навчання англійської мови',
    subtitle:
      'Проєкт розвитку для команди EVO від онлайн-школи JustSchool. Пройдіть коротке опитування — ми визначимо рівень, цілі та зручний розклад.',
    cta: 'Розпочати опитування',
    social_proof: 'Опитування для команди EVO',
  },
  {
    id: 1,
    type: 'text_input',
    question: 'Вкажіть, будь ласка, ваше ПІБ:',
    subtitle: 'Прізвище, ім’я та по батькові для реєстрації в корпоративній системі',
    placeholder: 'Шевченко Тарас Григорович',
    cta: 'Продовжити →',
  },
  {
    id: 2,
    type: 'phone_input',
    question: 'Вкажіть номер телефону:',
    subtitle: 'Для оперативного зв’язку та узгодження графіка з методистом',
    cta: 'Продовжити →',
  },
  {
    id: 3,
    type: 'email_input',
    question: 'Вкажіть електронну пошту:',
    subtitle: 'Просто введіть свій email',
    placeholder: 'example@gmail.com',
    cta: 'Продовжити →',
  },
  {
    id: 4,
    type: 'choice',
    question: 'Яка інтенсивність навчання була б для вас комфортною?',
    subtitle: 'Оберіть оптимальну кількість занять на тиждень',
    options: [
      {
        label: '1 раз на тиждень',
        value: '1x',
        desc: 'Підтримуючий формат для дуже високого навантаження',
      },
      {
        label: '2 рази на тиждень',
        value: '2x',
        desc: 'Оптимальний баланс між робочими завданнями та навчанням',
      },
      {
        label: '3 рази на тиждень',
        value: '3x',
        desc: 'Інтенсивний прогрес та відчутний результат вже за місяць',
      },
      {
        label: '4 рази на тиждень або більше',
        value: '4xplus',
        desc: 'Максимальне занурення в мовне середовище',
      },
    ],
  },
  {
    id: 5,
    type: 'schedule',
    question: 'Які дні та час вам найзручніші для занять?',
    subtitle: 'Оберіть зручні дні тижня та часові проміжки для уроків',
    cta: 'Продовжити →',
    days: [
      { label: 'Понеділок', value: 'mon' },
      { label: 'Вівторок', value: 'tue' },
      { label: 'Середа', value: 'wed' },
      { label: 'Четвер', value: 'thu' },
      { label: 'П’ятниця', value: 'fri' },
      { label: 'Субота', value: 'sat' },
      { label: 'Неділя', value: 'sun' },
    ],
    timeSlots: [
      { label: 'Перша половина дня', value: 'morning', time: '08:00 – 12:00' },
      { label: 'Обідній час', value: 'lunch', time: '12:00 – 15:00' },
      { label: 'Друга половина дня', value: 'afternoon', time: '15:00 – 18:00' },
      { label: 'Вечір', value: 'evening', time: '18:00 – 21:00' },
    ],
  },
  {
    id: 6,
    type: 'choice',
    question: 'Як ви оцінюєте свій поточний рівень англійської мови?',
    subtitle: 'Під кожен рівень ми надаємо адаптовану програму',
    options: [
      {
        label: 'Початковий (Beginner / Elementary)',
        value: 'beginner',
        desc: 'Знаю базові фрази або починаю вивчення з нуля',
      },
      {
        label: 'Нижче середнього (Pre-Intermediate)',
        value: 'pre_intermediate',
        desc: 'Розумію просту інформацію, можу будувати нескладні речення',
      },
      {
        label: 'Середній (Intermediate)',
        value: 'intermediate',
        desc: 'Можу підтримати бесіду на знайомі робочі та побутові теми',
      },
      {
        label: 'Вище середнього (Upper-Intermediate)',
        value: 'upper_intermediate',
        desc: 'Впевнено висловлюю думки, читаю ділові матеріали',
      },
      {
        label: 'Високий (Advanced / Proficiency)',
        value: 'advanced',
        desc: 'Вільне володіння, прагну відшліфувати нюанси й термінологію',
      },
      {
        label: 'Не знаю свій рівень',
        value: 'unknown',
        desc: 'Потрібна консультація або тестування з методистом',
      },
    ],
  },
  {
    id: 7,
    type: 'choice_with_other',
    question: 'Яка ваша основна мета у вивченні англійської мови?',
    subtitle: 'Оберіть головний орієнтир для вашої програми',
    options: [
      { label: 'Професійний розвиток', value: 'professional_growth' },
      { label: 'Робота та комунікація з колегами або клієнтами', value: 'work_communication' },
      { label: 'Підготовка до співбесід', value: 'interviews' },
      { label: 'Навчання', value: 'education' },
      { label: 'Переїзд або життя за кордоном', value: 'relocation' },
      { label: 'Вільне повсякденне спілкування', value: 'casual_talk' },
      { label: 'Особистий розвиток', value: 'self_growth' },
      { label: 'Інше', value: 'other' },
    ],
  },
  {
    id: 8,
    type: 'multi',
    question: 'У яких ситуаціях ви найчастіше плануєте використовувати англійську мову?',
    subtitle: 'Оберіть усі варіанти, які для вас актуальні',
    cta: 'Продовжити →',
    options: [
      { label: 'На роботі', value: 'at_work' },
      { label: 'Під час ділових зустрічей або презентацій', value: 'meetings' },
      { label: 'У листуванні', value: 'emails' },
      { label: 'У спілкуванні з іноземними колегами або клієнтами', value: 'international_colleagues' },
      { label: 'Під час подорожей', value: 'travel' },
      { label: 'У навчанні', value: 'study' },
      { label: 'У повсякденному спілкуванні', value: 'daily_talk' },
    ],
  },
  {
    id: 9,
    type: 'multi',
    question: 'Які навички ви хотіли б покращити насамперед?',
    subtitle: 'Оберіть пріоритетні сфери або оберіть все комплексно',
    cta: 'Продовжити →',
    options: [
      { label: 'Розмовну англійську', value: 'speaking' },
      { label: 'Граматику', value: 'grammar' },
      { label: 'Словниковий запас', value: 'vocabulary' },
      { label: 'Розуміння мови на слух', value: 'listening' },
      { label: 'Вимову', value: 'pronunciation' },
      { label: 'Письмову англійську', value: 'writing' },
      { label: 'Ділове листування', value: 'business_correspondence' },
      { label: 'Усе комплексно', value: 'all_complex' },
    ],
  },
  {
    id: 10,
    type: 'choice',
    question: 'Чи є у вас побажання щодо викладача?',
    subtitle: 'Ми підберемо викладача, з яким вам буде комфортно',
    options: [
      {
        label: 'Україномовний викладач',
        value: 'ukrainian_speaker',
        desc: 'Пояснення складних тем та граматики рідною мовою',
      },
      {
        label: 'Носій мови (Native speaker)',
        value: 'native_speaker',
        desc: 'Повне занурення в мовне середовище та автентична вимова',
      },
      {
        label: 'Не має значення',
        value: 'any',
        desc: 'Головне — професіоналізм, методика та результат',
      },
    ],
  },
  {
    id: 11,
    type: 'choice',
    question: 'Який напрям навчання вас цікавить?',
    subtitle: 'Програма буде налаштована під вашу сферу інтересів',
    options: [
      {
        label: 'Загальна англійська (General English)',
        value: 'general',
        desc: 'Впевнена розмовна мова, граматика, подорожі та щоденне спілкування',
      },
      {
        label: 'Бізнес-англійська (Business English)',
        value: 'business',
        desc: 'Переговори, презентації, мітинги та робоча комунікація',
      },
      {
        label: 'Англійська для IT, Product та E-commerce',
        value: 'it',
        desc: 'Термінологія, agile-комунікація, документація та робота з міжнародними партнерами',
      },
      {
        label: 'Поки не визначився / не визначилася',
        value: 'need_recommendation',
        desc: 'Потрібна рекомендація та допомога методиста на вступному уроці',
      },
    ],
  },
  {
    id: 12,
    type: 'loader',
    title: 'Формуємо вашу індивідуальну програму...',
    subtitle: 'Налаштовуємо програму під команду EVO',
    points: [
      'Аналізуємо ваш рівень та цілі',
      'Враховуємо робочий розклад та зручні дні',
      'Формуємо персоналізовану траєкторію',
      'Підбираємо сертифікованого викладача',
    ],
  },
  {
    id: 13,
    type: 'lead_form',
    title: 'Вашу програму сформовано',
    subtitle:
      'Перевірте контактні дані — методист JustSchool зв’яжеться з вами, щоб узгодити старт навчання.',
    cta: 'Надіслати заявку на навчання',
  },
];
