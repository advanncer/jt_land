import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import PhoneInput from './PhoneInput';
import logoWhite from './ds/assets/logo-horizontal-white.svg';
import { HERO, OFFER_LINE, PRIVACY_URL, QUESTIONS, REDIRECT_DELAY_MS, SEASON } from './data';
import type { Question, QuestionKey } from './data';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

const QUIZ_NAME = 'eng-child-season-90';
const DIALOGUE_ID = 'child_season_2026';
const LEAD_TYPE = 'english-for-children';
const DAYS_PER_ANSWER = SEASON.days / QUESTIONS.length; // 18

// Step map: 0 hero · 1–5 questions · 6 season ready · 7 form · 8 success
const STEP_READY = 6;
const STEP_FORM = 7;
const STEP_DONE = 8;
const STEP_NAMES = ['hero', 'age', 'level', 'worry', 'interests', 'time', 'season_ready', 'lead_form', 'success'];

const push = (data: Record<string, unknown>) => (window.dataLayer = window.dataLayer || []).push(data);

const HEART_COLORS = ['#FF7A7A', '#FFB21A', '#FFFFFF', '#FF4D6D'];

function Hearts() {
  return (
    <div className="hearts" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 22"
          className="heart"
          style={
            {
              left: `${(i * 8.3 + 4) % 96}%`,
              width: `${14 + ((i * 7) % 18)}px`,
              animationDuration: `${9 + (i % 5) * 1.6}s`,
              animationDelay: `${-(i * 1.3)}s`,
              color: HEART_COLORS[i % 4],
              '--y': `${(i * 37) % 92}%`, // static position under reduced motion
            } as React.CSSProperties
          }
        >
          <path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2 4.5 5.6 4.1 8 3.8 9.6 5.2 12 7.6c2.4-2.4 4-3.8 6.4-3.5 3.6.4 5.3 4.3 3.6 7.6C19.5 16.4 12 21 12 21z" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

function DaysGrid({ filled, compact = false }: { filled: number; compact?: boolean }) {
  return (
    <div className={`days ${compact ? 'days--compact' : ''}`} role="img" aria-label={`Зібрано ${filled} з ${SEASON.days} днів`}>
      {Array.from({ length: SEASON.days }, (_, i) => (
        <span key={i} className={i < filled ? 'is-on' : ''} style={i < filled ? { transitionDelay: `${(i % DAYS_PER_ANSWER) * 12}ms` } : undefined} />
      ))}
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<QuestionKey, string>>>({});
  const [interests, setInterests] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const [childName, setChildName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rawPhone, setRawPhone] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [geoCountry, setGeoCountry] = useState('UA');
  const [ipInfo, setIpInfo] = useState<{ ip?: string; country?: string }>({});

  const q: Question | null = step >= 1 && step <= QUESTIONS.length ? QUESTIONS[step - 1] : null;
  const answered = step === 0 ? 0 : Math.min(QUESTIONS.length, step - 1);
  const daysFilled = answered * DAYS_PER_ANSWER;
  const startLabel = SEASON.startLabel || 'найближчий набір';

  useEffect(() => {
    fetch('https://ipinfo.io/json')
      .then((r) => r.json())
      .then((data) => {
        setIpInfo(data);
        if (data?.country) setGeoCountry(data.country);
      })
      .catch(() => undefined);
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has('leadType')) {
        url.searchParams.set('leadType', LEAD_TYPE);
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    push({ event: 'quiz_step_reach', quiz_name: QUIZ_NAME, step_number: step, step_name: STEP_NAMES[step], leadType: LEAD_TYPE });
    if (step === STEP_READY) push({ event: 'season_complete', quiz_name: QUIZ_NAME, leadType: LEAD_TYPE });
  }, [step]);

  const goTo = (next: number) => {
    setBusy(false);
    setAnimKey((k) => k + 1);
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const answer = (key: QuestionKey, label: string) => {
    if (busy) return;
    setBusy(true);
    setAnswers((prev) => ({ ...prev, [key]: label }));
    window.setTimeout(() => goTo(step + 1), 200);
  };

  const toggleInterest = (label: string) =>
    setInterests((prev) => (prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]));

  const submitInterests = () => {
    if (interests.length === 0) return;
    setAnswers((prev) => ({ ...prev, interests: interests.join(', ') }));
    goTo(step + 1);
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // double-submission guard
    if (!childName.trim() || !name.trim() || !email.trim() || !isPhoneValid) return;
    setIsSubmitting(true);

    const cleanEmail = email.trim();
    const params = new URLSearchParams(window.location.search);
    const qa = [
      `ip:${ipInfo.ip || 'unknown'}|country:${ipInfo.country || 'unknown'}`,
      `Оффер: ${OFFER_LINE}`,
      `Вік дитини: ${answers.age || 'Не вказано'}`,
      `Рівень: ${answers.level || 'Не вказано'}`,
      `Що турбує: ${answers.worry || 'Не вказано'}`,
      `Інтереси (теми клубів): ${answers.interests || 'Не вказано'}`,
      `Час: ${answers.time || 'Не вказано'}`,
      `Імʼя дитини: ${childName.trim()}`,
      `Креатив (utm_content): ${params.get('utm_content') || 'не вказано'}`,
    ].join(' ||| ');

    const payload = {
      name: name.trim(),
      child_name: childName.trim(),
      phone: rawPhone,
      email: cleanEmail,
      qa,
      dialogueUrl: window.location.href,
      dialogueName: 'EngChild · Мамо, не пропусти! (90 днів розмовних клубів)',
      dialogueId: DIALOGUE_ID,
      quiz_name: QUIZ_NAME,
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign'),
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
        push({ event: 'form_success', quiz_name: QUIZ_NAME, leadType: LEAD_TYPE });
        window.fbq?.('track', 'Lead');
        const result = await res.json().catch(() => ({}));
        const uri = String(result?.redirectUri || '').trim();
        if (uri && !uri.includes('/uk/onboarding')) redirect = uri;
      }
    } catch {
      /* fall back to the login redirect */
    }
    clearTimeout(fallbackTimer);
    goTo(STEP_DONE);
    window.setTimeout(() => (window.location.href = redirect), REDIRECT_DELAY_MS);
  };

  const inQuiz = q !== null;

  return (
    <div className="page">
      <Hearts />
      <div className="col">
        <header className="h-12 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1">
            {step >= 1 && step <= STEP_FORM && (
              <button id="back-btn" type="button" onClick={() => goTo(step - 1)} aria-label="Назад" className="p-2 -ml-2 cursor-pointer">
                <ArrowLeft size={20} strokeWidth={2.2} />
              </button>
            )}
            <img src={logoWhite} alt="JustSchool" width={150} height={28} className="h-5 w-auto" />
          </div>
          {inQuiz && (
            <span className="counter tabular-nums" aria-live="polite">
              {daysFilled}/{SEASON.days}
            </span>
          )}
        </header>

        <main key={animKey} className="step-enter flex-1 flex flex-col pb-6">
          {/* ═══ HERO ═══ */}
          {step === 0 && (
            <section className="flex flex-col gap-3 pt-1">
              <span className="badge">Старт сезону{SEASON.startLabel ? ` · ${SEASON.startLabel}` : ''}</span>
              <h1 className="text-[2.6rem] leading-[1] font-black">{HERO.title}</h1>
              <p className="text-lg font-bold leading-snug">{HERO.subtitle}</p>
              <p className="text-[15px] leading-snug text-[var(--muted)]">{HERO.text}</p>
              <div className="card p-3.5 flex flex-col gap-2.5">
                <p className="font-black text-lg leading-tight">
                  90 днів — <span className="text-[var(--red)]">розмовних клубів у подарунок</span>
                </p>
                <DaysGrid filled={0} />
              </div>
              <button id="hero-start-btn" type="button" className="cta" onClick={() => goTo(1)}>
                {HERO.cta}
              </button>
              <p className="text-sm text-center text-[var(--muted)] -mt-1">{HERO.note}</p>
            </section>
          )}

          {/* ═══ QUIZ ═══ */}
          {q && (
            <section className="flex flex-col gap-3 pt-1">
              <div className="card p-3">
                <DaysGrid filled={daysFilled} compact />
                <p className="text-xs font-semibold text-[var(--ink)] mt-2 text-center">Кожна відповідь додає дні до сезону вашої дитини</p>
              </div>
              <h2 className="text-[1.75rem] leading-tight font-black mt-2">{q.question}</h2>
              {q.subtitle && <p className="text-[var(--muted)] -mt-1">{q.subtitle}</p>}
              <div className="grid gap-2.5">
                {q.options.map((o) => {
                  const selected = q.multi ? interests.includes(o.label) : answers[q.key] === o.label;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={q.multi ? selected : undefined}
                      onClick={() => (q.multi ? toggleInterest(o.label) : answer(q.key, o.label))}
                      className={`opt ${selected ? 'is-selected' : ''}`}
                    >
                      <span>
                        <span className="block font-bold">{o.label}</span>
                        {o.note && <span className="block text-sm opacity-75 mt-0.5">{o.note}</span>}
                      </span>
                      {q.multi ? (
                        <span className={`check ${selected ? 'is-on' : ''}`} aria-hidden="true">
                          {selected && <Check size={14} strokeWidth={3} />}
                        </span>
                      ) : (
                        <span className="font-black text-[var(--red)]" aria-hidden="true">
                          →
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {q.multi && (
                <button id="interests-next" type="button" className="cta mt-1" disabled={interests.length === 0} onClick={submitInterests}>
                  Далі →
                </button>
              )}
            </section>
          )}

          {/* ═══ SEASON READY ═══ */}
          {step === STEP_READY && (
            <section className="flex flex-col gap-4 pt-2">
              <span className="badge badge--pop self-start">90 / 90 днів зібрано</span>
              <h1 className="text-[2.2rem] leading-[1.02] font-black">Сезон для вашої дитини готовий</h1>
              <div className="card p-4">
                <DaysGrid filled={SEASON.days} compact />
                <dl className="summary mt-3">
                  {(
                    [
                      ['Вік', answers.age],
                      ['Старт', startLabel],
                      ['Теми клубів', answers.interests],
                      ['Час', answers.time],
                    ] as [string, string | undefined][]
                  )
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  <div className="is-offer">
                    <dt>Розмовні клуби</dt>
                    <dd>90 днів у подарунок</dd>
                  </div>
                </dl>
              </div>
              <button id="ready-cta" type="button" className="cta" onClick={() => goTo(STEP_FORM)}>
                Забронювати місце →
              </button>
            </section>
          )}

          {/* ═══ FORM ═══ */}
          {step === STEP_FORM && (
            <section className="flex flex-col gap-4 pt-2">
              <div className="card p-3.5 flex items-center gap-3">
                <span className="offer-pill">90</span>
                <p className="font-bold leading-snug">
                  {OFFER_LINE}
                  <span className="block text-sm font-medium opacity-75">
                    Старт: {startLabel} · {answers.time || 'зручний час'}
                  </span>
                </p>
              </div>
              <h2 className="text-[1.75rem] leading-tight font-black">Куди надіслати підтвердження місця?</h2>
              <form onSubmit={handleSubmitLead} className="flex flex-col gap-3">
                <label className="block">
                  <span className="label">Імʼя дитини</span>
                  <input id="child-name" type="text" value={childName} onChange={(e) => setChildName(e.target.value)} disabled={isSubmitting} required maxLength={40} className="field disabled:opacity-50" />
                </label>
                <label className="block">
                  <span className="label">Ваше імʼя</span>
                  <input id="lead-name" type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting} required autoComplete="name" className="field disabled:opacity-50" />
                </label>
                <label className="block">
                  <span className="label">Email</span>
                  <input id="lead-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} required autoComplete="email" className="field disabled:opacity-50" />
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
                <button id="lead-submit" type="submit" className="cta mt-1" disabled={isSubmitting || !isPhoneValid || !childName.trim() || !name.trim() || !email.trim()}>
                  {isSubmitting ? 'Бронюємо місце...' : 'Забронювати місце →'}
                </button>
                <p className="text-xs leading-snug text-center">
                  Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних відповідно до{' '}
                  <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
                    Політики конфіденційності
                  </a>
                  .
                </p>
              </form>
            </section>
          )}

          {/* ═══ SUCCESS ═══ */}
          {step === STEP_DONE && (
            <section className="flex-1 flex flex-col justify-center gap-4 py-12" role="status">
              <span className="badge badge--pop self-start">{OFFER_LINE}</span>
              {/* Name stays in the nominative: Ukrainian names can't be declined reliably in code */}
              <h1 className="text-[2.4rem] leading-[1.02] font-black">Місце заброньовано!</h1>
              <p className="text-xl font-bold">{childName.trim()} вже в сезоні розмовних клубів.</p>
              <p className="text-[var(--muted)]">Переходимо до особистого кабінету…</p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
