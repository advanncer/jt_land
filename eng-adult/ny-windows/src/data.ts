// «8 вікон до Нового року» — all texts and conditions live here.
// Texts are drafted from the brief; check them against the 8 emails of the series before launch.

export type Who = 'child' | 'self';
export type Subject = 'english' | 'math' | 'programming';

export interface Gift {
  n: number;
  mark: string; // big label on the card and in the window
  title: string;
  forWho: string;
  text: string;
  extra?: { label: string; value: string; note?: string };
  cta: string;
  defaultWho: Who;
  /** both audiences may pick; false = the toggle is hidden and defaultWho is used */
  whoToggle: boolean;
  /** true → onboarding redirect after the form; false → stay (materials go to email) */
  redirect: boolean;
  subject: Subject;
  /** shows a «Напрям» choice in the form (gift 1) */
  pickSubject?: boolean;
  /** shows the optional «Телефон друга» field (gift 7) */
  friendPhone?: boolean;
  promo?: string;
  /** a file the person can download right on the success screen */
  download?: { url: string; label: string };
}

export const CAMPAIGN = {
  year: 2026,
  /** window n opens on December (23 + n), 00:00 Kyiv time */
  firstDay: 24,
  /** [дата завершення акції] — ISO date (Kyiv), e.g. '2027-01-10'. Until then all 8 windows stay open after 31.12.
   *  null = windows stay open with no end. */
  endDate: null as string | null,
  /** [умови й термін дії] for gift 8; null hides the line */
  promoTerms: null as string | null,
};

export const GIFTS: Gift[] = [
  {
    n: 1,
    mark: 'FREE',
    title: 'Безкоштовний пробний урок',
    forWho: 'Дітям і дорослим',
    text: 'Живий урок з викладачем онлайн: познайомимося, визначимо рівень і складемо план на новий рік. Оберіть напрям: англійська для дитини чи для себе, математика або програмування.',
    cta: 'Записатися на пробний урок →',
    defaultWho: 'child',
    whoToggle: true,
    redirect: true,
    subject: 'english',
    pickSubject: true,
  },
  {
    n: 2,
    mark: '200',
    title: '200 фраз англійською під ялинкою',
    forWho: 'Для всієї родини',
    text: 'Добірка фраз на кожен день — вдома, у дорозі, на роботі й у школі. Посібник можна завантажити одразу після заявки.',
    extra: { label: 'Приклад', value: 'I’m at work', note: 'Я на роботі' },
    cta: 'Забрати 200 фраз →',
    // Google Drive file (must be shared «Anyone with the link»); uc?export=download starts the download directly
    download: { url: 'https://drive.google.com/uc?export=download&id=1HGyDOVfxC-6stvqxRV2h9l8zPJxtepPQ', label: 'Завантажити посібник' },
    defaultWho: 'self',
    whoToggle: true,
    redirect: false,
    subject: 'english',
  },
  {
    n: 3,
    mark: '6×7',
    title: '3 місяці математичних гуртків у подарунок',
    forWho: 'Для дітей',
    text: 'Математика, яка захоплює: логіка, задачі й ігри, після яких цифри перестають лякати. Залиште заявку — і дитина отримає 3 місяці математичних гуртків у подарунок.',
    extra: { label: 'Бонус', value: '3 місяці гуртків', note: 'у подарунок' },
    cta: 'Забрати 3 місяці гуртків →',
    defaultWho: 'child',
    whoToggle: false,
    redirect: true,
    subject: 'math',
  },
  {
    n: 4,
    mark: '</>',
    title: 'Створи щось своє в коді',
    forWho: 'Для дітей',
    text: 'Майстер-клас з програмування: дитина з викладачем створить свій перший маленький проєкт.',
    extra: { label: 'Перший рядок коду', value: 'print("Happy New Year!")' },
    cta: 'Записатися на майстер-клас →',
    defaultWho: 'child',
    whoToggle: false,
    redirect: true,
    subject: 'programming',
  },
  {
    n: 5,
    mark: '3 міс',
    title: '3 місяці розмов англійською',
    forWho: 'Для дорослих',
    text: 'Розмовний клуб у подарунок на 3 місяці: живі теми, міні-групи й практика без страху помилитися.',
    cta: 'Приєднатися до клубу →',
    defaultWho: 'self',
    whoToggle: false,
    redirect: true,
    subject: 'english',
  },
  {
    n: 6,
    mark: 'PDF',
    title: 'Здорові звички англійською',
    forWho: 'Для дорослих',
    text: 'Воркбук «Healthy lifestyle»: лексика про сон, їжу й рух і короткі вправи. Надішлемо PDF на вашу пошту.',
    cta: 'Забрати воркбук →',
    defaultWho: 'self',
    whoToggle: false,
    redirect: false,
    subject: 'english',
  },
  {
    n: 7,
    mark: '+2',
    title: 'Подарунок на двох',
    forWho: 'Вам і другу',
    text: 'Запросіть друга до JustSchool — і кожен з вас отримає по 2 уроки.',
    cta: 'Запросити друга →',
    defaultWho: 'self',
    whoToggle: true,
    redirect: true,
    subject: 'english',
    friendPhone: true,
  },
  {
    n: 8,
    mark: '−50%',
    title: 'Новий рік, нові можливості',
    forWho: 'Дітям і дорослим',
    text: 'Знижка до −50% на навчання з промокодом. Назвіть його менеджеру або залиште заявку — ми закріпимо знижку за вами.',
    extra: { label: 'Промокод', value: 'D26' },
    cta: 'Отримати знижку −50% →',
    defaultWho: 'self',
    whoToggle: true,
    redirect: true,
    subject: 'english',
    promo: 'D26',
  },
];

export const SUBJECTS: { id: Subject; label: string }[] = [
  { id: 'english', label: 'Англійська' },
  { id: 'math', label: 'Математика' },
  { id: 'programming', label: 'Програмування' },
];

export const PRIVACY_URL = 'https://justschool.me/uk/privacy-policy';
