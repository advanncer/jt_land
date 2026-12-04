import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Coffee, Gift, Moon, PenLine, Phone, Snowflake, Sunrise, TreePine } from 'lucide-react';
import PhoneInput from './PhoneInput';
import logoWhite from './ds/assets/logo-horizontal-white.svg';
import {
  BANNER,
  CONTACTS,
  FAQ,
  HERO,
  NOTEBOOK,
  PRIVACY_URL,
  REDIRECT_DELAY_MS,
  REVIEW,
  SLOTS,
  SUPPORT,
  TIMELINE,
  TIP,
} from './data';
import type { Slot } from './data';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
    /** Set by the inline script in index.html, which also strips these params from the URL */
    __emailPrefill?: Partial<Record<'name' | 'phone' | 'email' | 'cid', string>>;
  }
}

const QUIZ_NAME = 'eng-adult-email-winter';
const DIALOGUE_ID = 'email_winter_2026';
const LEAD_TYPE = 'english-for-adults';
const SLOT_ICONS = { morning: Sunrise, day: Coffee, evening: Moon };
const ICON = { strokeWidth: 2, 'aria-hidden': true } as const;

const push = (data: Record<string, unknown>) => (window.dataLayer = window.dataLayer || []).push(data);
const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const scrollToId = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });

// Prefill from the personalised email link (kept in memory only)
function readPrefill() {
  const p = window.__emailPrefill || {};
  const clean = (v?: string, max = 80) => {
    const s = (v || '').trim();
    // ignore unresolved merge tags like %NAME% or {{name}}
    if (!s || /[%{}$]/.test(s)) return '';
    return s.slice(0, max);
  };
  const name = clean(p.name, 40);
  return {
    name: name ? name.charAt(0).toUpperCase() + name.slice(1) : '',
    phone: clean(p.phone, 20),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(p.email)) ? clean(p.email) : '',
    cid: clean(p.cid, 40),
  };
}

const maskEmail = (e: string) => e.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + '•'.repeat(Math.min(5, b.length)) + c);

function Garland() {
  const colors = ['#FF5A5F', '#FFD166', '#4CC9F0', '#7BE495'];
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="garland-wire">
        <path d="M0 2 Q 8.3 9 16.6 2 T 33.3 2 T 50 2 T 66.6 2 T 83.3 2 T 100 2" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" />
      </svg>
      {Array.from({ length: 13 }, (_, i) => {
        const x = (i / 12) * 100;
        const y = 2 + 7 * Math.abs(Math.sin((x / 100) * Math.PI * 3));
        return (
          <span
            key={i}
            className="bulb"
            style={{ left: `${x}%`, top: `${y * 2.2}px`, backgroundColor: colors[i % 4], color: colors[i % 4], animationDelay: `${(i % 5) * 0.4}s` }}
          />
        );
      })}
    </div>
  );
}

function SnowEdge() {
  return (
    <svg className="snow-edge" viewBox="0 0 560 36" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 18 C 40 4, 70 30, 110 16 S 190 2, 230 18 S 310 32, 350 16 S 430 2, 470 18 S 530 30, 560 14 V36 H0 Z" fill="#FFFFFF" />
    </svg>
  );
}

function Banner() {
  const [still] = useState(reducedMotion);
  return (
    <div className="banner">
      {still ? (
        <picture>
          <source type="image/webp" srcSet={BANNER.posterWebp} />
          <img src={BANNER.posterJpg} width={BANNER.w} height={BANNER.h} alt={BANNER.alt} fetchPriority="high" />
        </picture>
      ) : (
        <video
          src={BANNER.mp4}
          poster={BANNER.posterWebp}
          width={BANNER.w}
          height={BANNER.h}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={BANNER.alt}
        />
      )}
    </div>
  );
}

export default function App() {
  const prefill = useMemo(readPrefill, []);
  const hasPrefill = !!(prefill.name || prefill.phone || prefill.email);

  const [ticked, setTicked] = useState(false);
  const [photoTip, setPhotoTip] = useState(false);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const [name, setName] = useState(prefill.name);
  const [email, setEmail] = useState(prefill.email);
  const [rawPhone, setRawPhone] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [editing, setEditing] = useState(!hasPrefill);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState('');
  const [geoCountry, setGeoCountry] = useState('UA');
  const [ipInfo, setIpInfo] = useState<{ ip?: string; country?: string }>({});
  const tipTimer = useRef(0);

  const prefillComplete = !!(prefill.name && prefill.email && isPhoneValid);
  const showFields = editing || !prefillComplete;
  const slotInfo = SLOTS.find((s) => s.id === slot);

  useEffect(() => {
    push({ event: 'email_landing_view', quiz_name: QUIZ_NAME, has_prefill: hasPrefill, leadType: LEAD_TYPE });
    fetch('https://ipinfo.io/json')
      .then((r) => r.json())
      .then((data) => {
        setIpInfo(data);
        if (data?.country) setGeoCountry(data.country);
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!done || !redirectUrl) return;
    const t = setTimeout(() => (window.location.href = redirectUrl), REDIRECT_DELAY_MS);
    return () => clearTimeout(t);
  }, [done, redirectUrl]);

  const tick = () => {
    if (!ticked) {
      setTicked(true);
      push({ event: 'checklist_tick', quiz_name: QUIZ_NAME });
    }
    setTimeout(() => scrollToId('gifts'), reducedMotion() ? 0 : 450);
  };

  const goToGifts = () => {
    if (!ticked) tick();
    else scrollToId('gifts');
  };

  const showPhotoTip = () => {
    setPhotoTip(true);
    window.clearTimeout(tipTimer.current);
    tipTimer.current = window.setTimeout(() => setPhotoTip(false), 2200);
  };

  const openGift = (s: Slot) => {
    const first = !slot;
    setSlot(s);
    push({ event: 'gift_open', quiz_name: QUIZ_NAME, slot: s });
    if (first) setTimeout(() => scrollToId('confirm'), reducedMotion() ? 0 : 700);
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // double-submission guard
    if (!slot || !name.trim() || !email.trim() || !isPhoneValid) return;
    setIsSubmitting(true);

    const cleanEmail = email.trim();
    const params = new URLSearchParams(window.location.search);
    const slotTitle = slotInfo?.title || slot;
    const qa = [
      `ip:${ipInfo.ip || 'unknown'}|country:${ipInfo.country || 'unknown'}`,
      'Повторний лід з email',
      '[EMAIL · ЗИМОВЕ ВІКНО 2026 · base_winter]',
      `Зручний час: ${slotTitle}`,
      `cid: ${prefill.cid || 'немає'}`,
      `Дані з листа: ${hasPrefill ? 'так' : 'ні'}`,
    ].join(' ||| ');

    const payload = {
      name: name.trim(),
      phone: rawPhone,
      email: cleanEmail,
      qa,
      // URL is already stripped of name/phone/email/cid by index.html
      dialogueUrl: window.location.href,
      dialogueName: 'Email · Зимове вікно 2026 (повторний лід)',
      dialogueId: DIALOGUE_ID,
      quiz_name: QUIZ_NAME,
      // Returning lead: identifiers so the CRM can update the existing contact instead of a new one
      returning_lead: true,
      esputnik_contact_id: prefill.cid || null,
      contact_id: prefill.cid || null,
      preferred_slot: slot,
      utm_source: params.get('utm_source') || 'esputnik',
      utm_medium: params.get('utm_medium') || 'email',
      utm_campaign: params.get('utm_campaign') || 'base_winter',
      utm_content: params.get('utm_content'),
      utm_term: params.get('utm_term'),
      utm_subject: 'English',
      subject: 'English',
      leadType: LEAD_TYPE,
      lead_type: LEAD_TYPE,
      Lead_type: LEAD_TYPE,
    };

    const fallbackUrl = cleanEmail
      ? `https://id.justschool.me/login?email=${encodeURIComponent(cleanEmail)}`
      : 'https://student.justschool.me/onboarding';
    const fallbackTimer = setTimeout(() => {
      window.location.href = fallbackUrl;
    }, 7000);

    let redirect = fallbackUrl;
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        push({ event: 'form_success', quiz_name: QUIZ_NAME, slot, leadType: LEAD_TYPE });
        window.fbq?.('track', 'Lead');
        const result = await res.json().catch(() => ({}));
        const uri = String(result?.redirectUri || '').trim();
        if (uri && !uri.includes('/uk/onboarding')) redirect = uri;
      }
    } catch {
      /* fall back to the login redirect */
    }
    clearTimeout(fallbackTimer);
    setRedirectUrl(redirect);
    setDone(true);
    setTimeout(() => scrollToId('notebook'), 50);
  };

  return (
    <div className="page">
      <div className="sheet">
        {/* ═══ HERO ═══ */}
        <header className="hero snow">
          <Garland />
          <div className="relative px-5 pt-14 pb-12 flex flex-col gap-4">
            <img src={logoWhite} alt="JustSchool" width={150} height={28} className="h-6 w-auto self-start" />
            <span className="badge">
              <Snowflake size={14} {...ICON} /> {HERO.badge}
            </span>
            <h1 className="text-[1.9rem] sm:text-[2.2rem] leading-[1.12] font-extrabold text-white">
              {prefill.name ? `${prefill.name}, ${HERO.title}` : HERO.title.charAt(0).toUpperCase() + HERO.title.slice(1)}
            </h1>
            <p className="text-[var(--hero-2)] leading-relaxed">{HERO.subtitle}</p>
            <Banner />
            <button id="hero-cta" type="button" className="cta" onClick={() => scrollToId('notebook')}>
              {HERO.cta}
            </button>
            <p className="text-sm text-[var(--hero-3)] text-center">{HERO.note}</p>
          </div>
          <SnowEdge />
        </header>

        <main className="px-5 pb-6">
          {/* ═══ NOTEBOOK ═══ */}
          <section id="notebook" className="notebook mt-6 scroll-mt-4" aria-labelledby="nb-title">
            <div className="flex items-center gap-2 mb-1">
              <PenLine size={18} {...ICON} className="text-[var(--nb-accent)]" />
              <h2 id="nb-title" className="text-xl font-extrabold">
                {NOTEBOOK.title}
              </h2>
            </div>
            <p className="text-sm text-[var(--grey)] mb-3">{NOTEBOOK.subtitle}</p>
            <ul className="flex flex-col">
              <li className="nb-row">
                <span className="nb-box is-checked">
                  <Check size={14} strokeWidth={3} aria-hidden="true" />
                </span>
                <s className="nb-text">Пережити цей рік</s>
                <span className="nb-note">готово</span>
              </li>
              <li className="nb-row">
                <span className="nb-box is-checked">
                  <Check size={14} strokeWidth={3} aria-hidden="true" />
                </span>
                <s className="nb-text">Купити подарунки близьким</s>
                <span className="nb-note">майже</span>
              </li>
              <li className="relative">
                <button type="button" className="nb-row w-full text-left cursor-pointer" onClick={showPhotoTip} aria-describedby={photoTip ? 'photo-tip' : undefined}>
                  <span className="nb-box" />
                  <span className="nb-text">Розібрати 4000 фото в телефоні</span>
                  <span className="nb-note">у 2027</span>
                </button>
                {photoTip && (
                  <span id="photo-tip" role="status" className="tooltip">
                    Це точно у 2027 :)
                  </span>
                )}
              </li>
              <li>
                <button
                  id="tick-english"
                  type="button"
                  aria-pressed={ticked}
                  onClick={tick}
                  disabled={done}
                  className={`nb-row nb-row--target w-full text-left cursor-pointer ${ticked ? 'is-ticked' : ''} ${done ? 'is-done' : ''}`}
                >
                  <span className={`nb-box nb-box--target ${ticked ? 'is-filled' : ''} ${done ? 'is-green' : ''}`}>
                    {ticked && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                  </span>
                  <span className="nb-text">
                    {done ? <s>Нарешті заговорити англійською</s> : ticked ? 'Перший крок — один урок' : <mark>Нарешті заговорити англійською</mark>}
                  </span>
                  <span className={`nb-note ${done ? 'text-[var(--nb-check)]' : 'text-[var(--nb-accent)]'}`}>
                    {done ? 'почато' : ticked ? '' : '← ще встигаєте'}
                  </span>
                </button>
              </li>
            </ul>
            {done ? (
              <div className="mt-4 rounded-xl bg-white border border-[var(--nb-line)] p-4" role="status">
                <p className="font-bold">Галочку поставлено. Переходимо в кабінет — оберіть точний час уроку.</p>
                <button id="go-now-btn" type="button" className="cta mt-3 w-full" onClick={() => redirectUrl && (window.location.href = redirectUrl)}>
                  Перейти зараз →
                </button>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--grey)] leading-relaxed">{NOTEBOOK.after}</p>
            )}
          </section>

          {/* ═══ GIFTS ═══ */}
          {ticked && !done && (
            <section id="gifts" className="mt-10 scroll-mt-4 reveal" aria-labelledby="gifts-title">
              <h2 id="gifts-title" className="text-2xl font-extrabold flex items-center gap-2">
                <TreePine size={22} {...ICON} className="text-[var(--nb-check)]" /> Під ялинкою три подарунки
              </h2>
              <p className="text-[var(--grey)] mt-1">У кожному той самий урок, але в різний час. Оберіть свій.</p>
              <div className="grid grid-cols-3 gap-3 mt-5" role="group" aria-label="Оберіть час уроку">
                {SLOTS.map((s) => {
                  const Icon = SLOT_ICONS[s.id];
                  const open = slot === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={open}
                      onClick={() => openGift(s.id)}
                      className={`gift gift--${s.color} ${open ? 'is-open' : ''} ${slot && !open ? 'is-dim' : ''}`}
                    >
                      <span className="gift-box">
                        <span className="gift-lid">
                          <span className="gift-bow" />
                        </span>
                        <span className="gift-body">{open && <span className="gift-inside">Ваш урок: {s.title.toLowerCase()}</span>}</span>
                      </span>
                      <span className="flex items-center justify-center gap-1 font-bold mt-2">
                        <Icon size={16} {...ICON} /> {s.title}
                      </span>
                      <span className="block text-xs text-[var(--grey)]">{s.note}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* ═══ CONFIRM FORM ═══ */}
          {ticked && slot && !done && (
            <section id="confirm" className="mt-10 scroll-mt-4 reveal" aria-labelledby="confirm-title">
              <h2 id="confirm-title" className="text-2xl font-extrabold">
                Підтвердіть запис
              </h2>
              <div className="summary mt-3">
                <Gift size={20} {...ICON} className="text-[var(--nb-accent)] shrink-0" />
                <span>
                  <b>Пробний урок</b> · 50 хв онлайн · {slotInfo?.title} · <b className="text-[var(--nb-check)]">Безкоштовно</b>
                </span>
              </div>
              <form onSubmit={handleSubmitLead} className="mt-4 flex flex-col gap-3">
                {!showFields && (
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--soft)] p-4 flex items-start justify-between gap-3">
                    <div className="text-sm">
                      <div className="font-bold">{name}</div>
                      <div className="text-[var(--grey)]">{rawPhone}</div>
                      <div className="text-[var(--grey)]">{maskEmail(email)}</div>
                    </div>
                    <button id="edit-btn" type="button" className="text-sm font-bold text-[#2F5BC4] underline cursor-pointer" onClick={() => setEditing(true)} disabled={isSubmitting}>
                      Змінити
                    </button>
                  </div>
                )}
                <div className={showFields ? 'flex flex-col gap-3' : 'hidden'}>
                  <label className="block">
                    <span className="block text-sm font-semibold mb-1">Імʼя</span>
                    <input id="lead-name" type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting} required autoComplete="name" className="field disabled:opacity-50" />
                  </label>
                  <div>
                    <label htmlFor="phone-input" className="block text-sm font-semibold mb-1">
                      Телефон
                    </label>
                    <PhoneInput
                      onChange={(raw, valid) => {
                        setRawPhone(raw);
                        setIsPhoneValid(valid);
                      }}
                      initialCountry={geoCountry}
                      initialValue={prefill.phone}
                      disabled={isSubmitting}
                    />
                  </div>
                  <label className="block">
                    <span className="block text-sm font-semibold mb-1">Email</span>
                    <input id="lead-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} required autoComplete="email" className="field disabled:opacity-50" />
                  </label>
                </div>
                <button id="lead-submit" type="submit" className="cta" disabled={isSubmitting || !isPhoneValid || !name.trim() || !email.trim()}>
                  {isSubmitting ? 'Записуємо...' : 'Закреслити пункт →'}
                </button>
                <p className="text-[11px] leading-snug text-[var(--grey)] text-center">
                  Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних відповідно до{' '}
                  <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
                    Політики конфіденційності
                  </a>
                  .
                </p>
              </form>
            </section>
          )}

          {/* ═══ TIMELINE ═══ */}
          <section className="mt-12" aria-labelledby="tl-title">
            <h2 id="tl-title" className="text-2xl font-extrabold">
              Що всередині: 50 хвилин уроку
            </h2>
            <ol className="timeline mt-4">
              {TIMELINE.map((s) => (
                <li key={s.t}>
                  <span className="tl-time">{s.t}</span>
                  <div>
                    <div className="font-bold">{s.title}</div>
                    <p className="text-sm text-[var(--grey)] mt-0.5 leading-relaxed">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* ═══ FAQ ═══ */}
          <section className="mt-12" aria-labelledby="faq-title">
            <h2 id="faq-title" className="sr-only">
              Питання
            </h2>
            <div className="flex flex-col gap-2">
              {FAQ.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className="faq">
                    <button type="button" aria-expanded={open} aria-controls={`faq-${i}`} onClick={() => setOpenFaq(open ? null : i)} className="w-full flex items-center justify-between gap-3 text-left font-bold p-4 cursor-pointer">
                      {f.q}
                      <ChevronDown size={18} {...ICON} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && (
                      <p id={`faq-${i}`} className="px-4 pb-4 text-sm text-[var(--grey)] leading-relaxed">
                        {f.a === 'support' ? (
                          <>
                            Просто напишіть нам у{' '}
                            {SUPPORT.telegram ? (
                              <a href={SUPPORT.telegram} target="_blank" rel="noreferrer" className="underline font-semibold">
                                Telegram
                              </a>
                            ) : (
                              'Telegram'
                            )}{' '}
                            чи{' '}
                            {SUPPORT.viber ? (
                              <a href={SUPPORT.viber} className="underline font-semibold">
                                Viber
                              </a>
                            ) : (
                              'Viber'
                            )}
                            , і ми перенесемо урок.
                          </>
                        ) : (
                          f.a
                        )}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {REVIEW && (
            <figure className="mt-12 rounded-2xl bg-[var(--soft)] border border-[var(--line)] p-5">
              <blockquote className="text-lg font-medium leading-snug">«{REVIEW.text}»</blockquote>
              <figcaption className="mt-3 text-sm text-[var(--grey)]">
                {REVIEW.author} — {REVIEW.meta}
              </figcaption>
            </figure>
          )}
        </main>

        {/* ═══ FINAL NIGHT BLOCK ═══ */}
        <section className="night snow">
          <div className="relative px-5 py-12 text-center flex flex-col items-center gap-3">
            <TreePine size={32} {...ICON} className="text-[var(--cta)]" />
            <h2 className="text-2xl font-extrabold text-white">Перший урок ще у 2026-му</h2>
            <p className="text-[var(--hero-2)]">А у 2027 ви зайдете вже зі своїм рівнем і планом</p>
            <button id="final-cta" type="button" className="cta mt-2 w-full max-w-xs" onClick={goToGifts} disabled={done}>
              Обрати свій час
            </button>
            <p className="text-sm text-[var(--hero-3)]">{HERO.note}</p>
          </div>
        </section>

        {/* ═══ ENGLISH TIP ═══ */}
        <section className="px-5 py-8">
          <div className="rounded-2xl bg-[var(--soft)] border border-[var(--line)] p-5">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-[#2F5BC4] uppercase">
              <Snowflake size={14} {...ICON} /> English tip
            </div>
            <div className="mt-2 text-xl font-extrabold">{TIP.word}</div>
            <div className="text-sm text-[var(--grey)]">{TIP.ipa}</div>
            <p className="mt-2">{TIP.meaning}</p>
            <p className="mt-2 italic">{TIP.example}</p>
            <p className="text-sm text-[var(--grey)]">{TIP.exampleUk}</p>
          </div>
        </section>

        <footer className="px-5 pb-8 text-center text-sm text-[var(--grey)] flex flex-col items-center gap-3">
          <a href={CONTACTS.phoneHref} className="inline-flex items-center gap-2 font-bold text-[var(--ink)]">
            <Phone size={16} {...ICON} /> {CONTACTS.phone} <span className="font-normal text-[var(--grey)]">(безкоштовно)</span>
          </a>
          <nav aria-label="Соцмережі" className="flex gap-4">
            {CONTACTS.socials.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                {s.name}
              </a>
            ))}
          </nav>
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="text-xs underline">
            Політика конфіденційності
          </a>
        </footer>
      </div>
    </div>
  );
}
