import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, Gift as GiftIcon, Lock } from 'lucide-react';
import PhoneInput from './PhoneInput';
import logoBlack from './ds/assets/logo-horizontal-black.svg';
import { CAMPAIGN, GIFTS, PRIVACY_URL, SUBJECTS } from './data';
import type { Gift, Subject, Who } from './data';
import { DIALOGUE_ID, QUIZ_NAME, daysWord, fallbackUrl, getClock, leadTypeFor, longDate, openDate, push, shortDate, windowState } from './lib';
import type { WindowState } from './lib';

type View = { kind: 'house' } | { kind: 'gift' | 'lock' | 'form' | 'done'; n: number };

const STATE_LABEL: Record<WindowState, string> = { today: 'сьогодні', past: 'відкрито', locked: '' };
const SUBJECT_CODE: Record<Subject, string> = { english: 'English', math: 'Math', programming: 'Programming' };
const gift = (n: number) => GIFTS[n - 1];
const giftFromHash = () => {
  const m = window.location.hash.match(/^#gift-([1-8])$/);
  return m ? Number(m[1]) : null;
};
const setHash = (n: number | null) => {
  const url = window.location.pathname + window.location.search + (n ? `#gift-${n}` : '');
  try {
    window.history.replaceState(null, '', url);
  } catch {
    /* ignore */
  }
};

function House({ day, onOpen }: { day: number; onOpen: (n: number) => void }) {
  return (
    <div className="house" aria-label="Будиночок JustSchool з 8 вікнами">
      <div className="chimney" aria-hidden="true" />
      <div className="roof" aria-hidden="true">
        <div className="roof-snow" />
      </div>
      <div className="facade">
        <div className="windows">
          {GIFTS.map((g) => {
            const st = windowState(g.n, day);
            const date = openDate(g.n);
            return (
              <button
                key={g.n}
                type="button"
                className={`win win--${st}`}
                onClick={() => onOpen(g.n)}
                aria-label={st === 'locked' ? `Вікно ${g.n}, відкриється ${longDate(date)}` : `Вікно ${g.n}: ${g.title}`}
              >
                <span className="win-n">{g.n}</span>
                <span className="win-sub">{st === 'locked' ? shortDate(date) : STATE_LABEL[st]}</span>
              </button>
            );
          })}
        </div>
        <div className="door" aria-hidden="true">
          <span className="door-knob" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const clock = useMemo(getClock, []);
  const { day, ended } = clock;
  const [view, setView] = useState<View>({ kind: 'house' });
  const [anim, setAnim] = useState(0);

  const [who, setWho] = useState<Who>('self');
  const [subject, setSubject] = useState<Subject>('english');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rawPhone, setRawPhone] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [friendPhone, setFriendPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [redirectTo, setRedirectTo] = useState('');
  const [geoCountry, setGeoCountry] = useState('UA');
  const [ipInfo, setIpInfo] = useState<{ ip?: string; country?: string }>({});
  const listRef = useRef<HTMLElement>(null);

  const todayN = day >= 1 && day <= 8 ? day : day >= 9 ? 8 : 1;

  const go = useCallback((v: View) => {
    setView(v);
    setAnim((a) => a + 1);
    window.scrollTo(0, 0);
  }, []);

  const openWindow = useCallback(
    (n: number) => {
      const st = windowState(n, day);
      push({ event: 'window_open', n, state: st });
      setHash(n);
      go({ kind: st === 'locked' ? 'lock' : 'gift', n });
    },
    [day, go],
  );

  useEffect(() => {
    push({ event: 'landing_view', day });
    const n = giftFromHash();
    if (n) openWindow(n);
    const onHash = () => {
      const h = giftFromHash();
      if (h) openWindow(h);
    };
    window.addEventListener('hashchange', onHash);
    fetch('https://ipinfo.io/json')
      .then((r) => r.json())
      .then((d) => {
        setIpInfo({ ip: d.ip, country: d.country });
        if (d.country) setGeoCountry(d.country);
      })
      .catch(() => {});
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After a successful lead for a redirecting gift: 3 s on the success screen, then onboarding
  useEffect(() => {
    if (!redirectTo) return;
    const t = setTimeout(() => window.location.assign(redirectTo), 3000);
    return () => clearTimeout(t);
  }, [redirectTo]);

  const toHouse = () => {
    setHash(null);
    go({ kind: 'house' });
  };

  const startForm = (g: Gift) => {
    push({ event: 'gift_cta', n: g.n });
    setWho(g.defaultWho);
    setSubject(g.subject);
    go({ kind: 'form', n: g.n });
  };

  const current = view.kind === 'house' ? null : gift(view.n);
  const effWho: Who = subject !== 'english' ? 'child' : who;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = !!name.trim() && isPhoneValid && emailOk;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // double-submission guard
    if (!current || !canSubmit) return;
    setIsSubmitting(true);
    const g = current;
    const params = new URLSearchParams(window.location.search);
    const leadType = leadTypeFor(g, effWho, subject);
    const friendDigits = friendPhone.replace(/\D/g, '');
    const qa = [
      `ip:${ipInfo.ip || 'unknown'}|country:${ipInfo.country || 'unknown'}`,
      `[8 ВІКОН ДО НОВОГО РОКУ · ВІКНО ${g.n} · ${shortDate(openDate(g.n))}]`,
      `Подарунок: ${g.n} — ${g.title}`,
      `Для кого: ${effWho === 'child' ? 'Для дитини' : 'Для себе'}`,
      ...(g.pickSubject ? [`Напрям: ${SUBJECTS.find((s) => s.id === subject)?.label}`] : []),
      ...(g.friendPhone ? [`Телефон друга: ${friendDigits ? '+' + friendDigits : 'не вказано'}`] : []),
      ...(g.promo ? [`Промокод: ${g.promo}`] : []),
      `Креатив (utm_content): ${params.get('utm_content') || 'не вказано'}`,
    ].join(' ||| ');

    const payload = {
      name: name.trim(),
      phone: rawPhone,
      email: email.trim(),
      qa,
      dialogueUrl: window.location.href,
      dialogueName: `8 вікон до Нового року · Вікно ${g.n}: ${g.title}`,
      dialogueId: DIALOGUE_ID,
      quiz_name: QUIZ_NAME,
      gift_number: g.n,
      gift_for: effWho,
      ...(g.promo ? { promo_code: g.promo } : {}),
      ...(g.friendPhone && friendDigits ? { friend_phone: '+' + friendDigits } : {}),
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign') || 'ny_windows_2026',
      utm_content: params.get('utm_content'),
      utm_term: params.get('utm_term'),
      utm_subject: SUBJECT_CODE[subject],
      subject: SUBJECT_CODE[subject],
      leadType,
      lead_type: leadType,
      Lead_type: leadType,
    };

    const safeRedirect = (uri?: string) => (uri && !uri.includes('/uk/onboarding') ? uri : fallbackUrl(email.trim()));
    // Network hangs → still show success and (for redirecting gifts) send the person on
    const fallbackTimer = setTimeout(() => {
      go({ kind: 'done', n: g.n });
      if (g.redirect) window.location.assign(fallbackUrl(email.trim()));
    }, 7000);
    let uri = '';
    try {
      const res = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await res.json().catch(() => ({}));
      uri = result?.redirectUri || '';
      if (res.ok) {
        push({ event: 'form_success', n: g.n, who: effWho, leadType });
        window.fbq?.('track', 'Lead');
      }
    } catch {
      /* fall through to the success screen + fallback redirect */
    }
    clearTimeout(fallbackTimer);
    setIsSubmitting(false);
    go({ kind: 'done', n: g.n });
    if (g.redirect) setRedirectTo(safeRedirect(uri));
  };

  const nextLine = day >= 1 && day < 8 ? ' А завтра в будиночку засвітиться наступне вікно.' : ' З Новим роком!';

  return (
    <div className="page">
      <header className="topbar">
        <div className="col flex items-center justify-between gap-3">
          <img src={logoBlack} alt="JustSchool" width={118} height={26} className="h-[26px] w-auto" />
          <p className="countdown">
            {clock.daysToNewYear > 0 ? (
              <>
                До Нового року: <b>{clock.daysToNewYear} {daysWord(clock.daysToNewYear)}</b>
              </>
            ) : (
              <b>З Новим роком!</b>
            )}
          </p>
        </div>
      </header>
      <div className="snow" aria-hidden="true" />

      {/* ═══ HOUSE ═══ */}
      {view.kind === 'house' && (
        <main className="col relative">
          <section className="hero">
            <span className="badge">24–31 грудня · щодня новий подарунок</span>
            <h1 className="h1">8 вікон до Нового року</h1>
            <p className="lead">Щодня в будиночку JustSchool світиться нове вікно — а за ним подарунок для вас і дітей.</p>
            <House day={day} onOpen={openWindow} />
            {ended ? (
              <p className="ended" role="status">
                Акцію завершено. Дякуємо, що були з нами!
              </p>
            ) : (
              <>
                <p className="hint">{day === 0 ? `Перше вікно засвітиться ${longDate(openDate(1))}` : 'Торкніться вікна, що світиться'}</p>
                <button id="hero-cta" type="button" className="btn btn--accent" onClick={() => openWindow(todayN)}>
                  {day === 0 ? 'Подивитися перше вікно →' : day >= 9 ? 'Відкрити вікно 8 →' : `Відкрити вікно ${todayN} →`}
                </button>
                {day >= 2 && (
                  <button type="button" className="sublink" onClick={() => listRef.current?.scrollIntoView({ behavior: 'smooth' })}>
                    Пропустили вікно? Минулі подарунки ще доступні
                  </button>
                )}
              </>
            )}
          </section>

          <section ref={listRef} aria-labelledby="all-title" className="py-10">
            <h2 id="all-title" className="h2">
              Усі вікна будиночка
            </h2>
            <ol className="flex flex-col gap-2.5">
              {GIFTS.map((g) => {
                const st = windowState(g.n, day);
                return (
                  <li key={g.n}>
                    <button type="button" className={`row row--${st}`} onClick={() => openWindow(g.n)}>
                      <span className="row-n">{g.n}</span>
                      <span className="flex-1 min-w-0 text-left">
                        <span className="block font-bold leading-snug">{st === 'locked' ? 'Подарунок ще за вікном' : g.title}</span>
                        <span className="block row-sub">{st === 'locked' ? `Відкриється ${longDate(openDate(g.n))}` : `${g.forWho} · ${st === 'today' ? 'сьогодні' : 'відкрито'}`}</span>
                      </span>
                      {st === 'locked' ? <Lock size={20} aria-hidden="true" /> : <span className="row-mark">{g.mark}</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
          <footer className="footer">
            © JustSchool · Онлайн-школа англійської, математики й програмування
            {clock.testing && <span className="block mt-2">Тестовий режим: день {day} (?day=)</span>}
          </footer>
        </main>
      )}

      {/* ═══ GIFT CARD ═══ */}
      {view.kind === 'gift' && current && (
        <main key={anim} className="col py-5 slide-up">
          <button type="button" className="back" onClick={toHouse}>
            <ArrowLeft size={20} aria-hidden="true" /> До будиночка
          </button>
          <article className="gift-card">
            <span className="badge badge--dark">
              Вікно {current.n} · {longDate(openDate(current.n))}
            </span>
            <p className="gift-for">{current.forWho}</p>
            <p className="gift-mark" aria-hidden="true">
              {current.mark}
            </p>
            <h1 className="gift-title">{current.title}</h1>
            <p className="gift-text">{current.text}</p>
            {current.extra && (
              <div className="gift-extra">
                <span className="gift-extra-label">{current.extra.label}</span>
                <span className={`gift-extra-value ${current.promo || current.n === 4 ? 'font-mono' : ''}`}>{current.extra.value}</span>
                {current.extra.note && <span className="gift-extra-note">— {current.extra.note}</span>}
              </div>
            )}
            {current.promo && CAMPAIGN.promoTerms && <p className="gift-terms">{CAMPAIGN.promoTerms}</p>}
            {ended ? (
              <p className="ended ended--light">Акцію завершено.</p>
            ) : (
              <button id="gift-cta" type="button" className="btn btn--accent mt-2" onClick={() => startForm(current)}>
                {current.cta}
              </button>
            )}
          </article>
        </main>
      )}

      {/* ═══ LOCKED ═══ */}
      {view.kind === 'lock' && current && (
        <main key={anim} className="col py-5 slide-up">
          <button type="button" className="back" onClick={toHouse}>
            <ArrowLeft size={20} aria-hidden="true" /> До будиночка
          </button>
          <section className="lock-card">
            <span className="lock-icon">
              <Lock size={36} aria-hidden="true" />
            </span>
            <h1 className="gift-title text-center">
              Вікно {current.n} відкриється {longDate(openDate(current.n))}
            </h1>
            <p className="text-center">
              Ми надішлемо лист у цей день.{day >= 1 ? ' А поки — сьогоднішній подарунок уже чекає.' : ''}
            </p>
            <button id="lock-cta" type="button" className="btn btn--accent" onClick={() => (day >= 1 ? openWindow(todayN) : toHouse())}>
              {day >= 1 ? 'До сьогоднішнього вікна →' : 'До будиночка →'}
            </button>
          </section>
        </main>
      )}

      {/* ═══ FORM ═══ */}
      {view.kind === 'form' && current && (
        <main key={anim} className="col py-5 slide-up">
          <button type="button" className="back" onClick={() => go({ kind: 'gift', n: current.n })} disabled={isSubmitting}>
            <ArrowLeft size={20} aria-hidden="true" /> До подарунка
          </button>
          <section className="form-card">
            <div className="plaque">
              <span className="plaque-mark">{current.mark}</span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold opacity-80">Вікно {current.n}</span>
                <span className="block font-bold leading-snug">{current.title}</span>
              </span>
            </div>
            <h1 className="form-title">Куди надіслати подарунок?</h1>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {current.pickSubject && (
                <fieldset>
                  <legend className="label">Напрям</legend>
                  <div className="seg seg--3">
                    {SUBJECTS.map((s) => (
                      <button key={s.id} type="button" aria-pressed={subject === s.id} disabled={isSubmitting} onClick={() => setSubject(s.id)} className="seg-btn">
                        {s.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              {current.whoToggle && subject === 'english' && (
                <div className="seg" role="group" aria-label="Для кого подарунок">
                  {(['child', 'self'] as Who[]).map((w) => (
                    <button key={w} type="button" aria-pressed={who === w} disabled={isSubmitting} onClick={() => setWho(w)} className="seg-btn">
                      {w === 'child' ? 'Для дитини' : 'Для себе'}
                    </button>
                  ))}
                </div>
              )}
              {subject !== 'english' && current.pickSubject && <p className="text-[15px] text-[var(--muted)] -mt-2">Математика й програмування — для дітей.</p>}
              <label className="block">
                <span className="label">{effWho === 'child' ? 'Ваше імʼя' : 'Імʼя'}</span>
                <input id="lead-name" type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting} required autoComplete="name" className="field disabled:opacity-50" />
              </label>
              <div>
                <label htmlFor="phone-input" className="label">
                  Телефон
                </label>
                <PhoneInput
                  onChange={(raw, valid) => {
                    setRawPhone(raw);
                    setIsPhoneValid(valid);
                  }}
                  initialCountry={geoCountry}
                  disabled={isSubmitting}
                />
              </div>
              <label className="block">
                <span className="label">Email</span>
                <input id="lead-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} required autoComplete="email" className="field disabled:opacity-50" />
                {!current.redirect && !current.download && <span className="block mt-1.5 text-[15px] text-[var(--muted)]">Сюди надішлемо PDF.</span>}
              </label>
              {current.friendPhone && (
                <label className="block">
                  <span className="label">
                    Телефон друга <span className="font-normal text-[var(--muted)]">— за бажанням</span>
                  </span>
                  <input id="friend-phone" type="tel" inputMode="tel" value={friendPhone} onChange={(e) => setFriendPhone(e.target.value.replace(/[^\d+\s()-]/g, ''))} disabled={isSubmitting} placeholder="+380" autoComplete="off" className="field disabled:opacity-50" />
                </label>
              )}
              <button id="lead-submit" type="submit" className="btn btn--accent" disabled={isSubmitting || !canSubmit}>
                {isSubmitting ? 'Надсилаємо...' : 'Забрати подарунок →'}
              </button>
              <p className="consent">
                Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних відповідно до{' '}
                <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
                  Політики конфіденційності
                </a>
                .
              </p>
            </form>
          </section>
        </main>
      )}

      {/* ═══ SUCCESS ═══ */}
      {view.kind === 'done' && current && (
        <main key={anim} className="col py-8 slide-up">
          <section className="form-card text-center" role="status">
            <span className="lock-icon lock-icon--gift">
              <GiftIcon size={36} aria-hidden="true" />
            </span>
            <h1 className="gift-title">Подарунок ваш!</h1>
            {current.redirect ? (
              <p>
                Менеджер звʼяжеться з вами, щоб підібрати зручний час.{nextLine}
              </p>
            ) : current.download ? (
              <p>Посібник «200 фраз англійською» уже ваш — завантажте його просто зараз.{nextLine}</p>
            ) : (
              <p>
                Воркбук уже летить на {email.trim() || 'вашу пошту'}.{nextLine}
              </p>
            )}
            {current.download && (
              <a id="gift-download" className="btn btn--accent gap-2" href={current.download.url} target="_blank" rel="noreferrer" onClick={() => push({ event: 'gift_download', n: current.n })}>
                <Download size={20} aria-hidden="true" /> {current.download.label}
              </a>
            )}
            {current.redirect && redirectTo ? (
              <a id="go-now" className="btn btn--accent" href={redirectTo}>
                Перейти зараз
              </a>
            ) : (
              !current.redirect && (
                <button type="button" className={current.download ? 'sublink sublink--dark mx-auto' : 'btn btn--accent'} onClick={toHouse}>
                  ← До будиночка
                </button>
              )
            )}
          </section>
        </main>
      )}
    </div>
  );
}
