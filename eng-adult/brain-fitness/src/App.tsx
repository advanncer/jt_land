import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Mail, MessageCircle, Send, Sparkles } from 'lucide-react';
import PhoneInput from './PhoneInput';
import logoBlack from './ds/assets/logo-horizontal-black.svg';
import DayPage from './Day';
import { EXERCISES } from './exerciseList';
import Rings from './Rings';
import { CHANNELS, CHANNEL_IN, DISCLAIMER, EXERCISE_TITLES, FAQ, FOR_WHOM, HERO, HOW, LEVELS, MINUTES, PRAISE, PRIVACY_URL, SCALES, WEEK } from './data';
import type { Channel } from './data';
import { DIALOGUE_ID, LEAD_TYPE, QUIZ_NAME, SEGMENT, basePath, push, readStore, strengths, toScores, writeStore } from './lib';
import type { Scores } from './lib';

type Stage = 'landing' | 'exercise' | 'result' | 'form' | 'done';
interface Progress {
  stage: Stage;
  ex: number;
  exScores: (number | null)[]; // null = skipped
  level: string;
  minutes: string;
  skipQuiz: boolean;
}

const STORE_KEY = 'bf_warmup';
const BASELINE_KEY = 'bf_baseline'; // only the three ring values, for the day-7 «було / стало»
const EMPTY: Progress = { stage: 'landing', ex: 0, exScores: [], level: '', minutes: '', skipQuiz: false };
const CHANNEL_ICONS = { viber: MessageCircle, telegram: Send, email: Mail };

export default function App() {
  const dayMatch = window.location.pathname.match(/\/day-([1-7])\/?$/);
  if (dayMatch) return <DayPage n={Number(dayMatch[1])} />;
  return <Main />;
}

function Main() {
  const [p, setP] = useState<Progress>(() => {
    const saved = readStore<Progress>('session', STORE_KEY);
    return saved && saved.stage !== 'done' ? saved : EMPTY;
  });
  const [praise, setPraise] = useState('');
  const [showSticky, setShowSticky] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const heroCta = useRef<HTMLButtonElement>(null);

  const [channel, setChannel] = useState<Channel | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rawPhone, setRawPhone] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cid, setCid] = useState('');
  const [geoCountry, setGeoCountry] = useState('UA');
  const [ipInfo, setIpInfo] = useState<{ ip?: string; country?: string }>({});

  const scores = useMemo(() => toScores(p.exScores), [p.exScores]);
  const update = (patch: Partial<Progress>) =>
    setP((prev) => {
      const next = { ...prev, ...patch };
      writeStore('session', STORE_KEY, next);
      return next;
    });

  useEffect(() => {
    push({ event: 'landing_view' });
    fetch('https://ipinfo.io/json')
      .then((r) => r.json())
      .then((d) => {
        setIpInfo(d);
        if (d?.country) setGeoCountry(d.country);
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
    const name = p.stage === 'exercise' ? `exercise_${p.ex + 1}` : p.stage;
    push({ event: 'quiz_step_reach', step_name: name });
    if (p.stage === 'result') push({ event: 'result_view', ...scores });
    if (p.stage === 'form') push({ event: 'form_view', skip_quiz: p.skipQuiz });
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.stage, p.ex]);

  // Sticky CTA on the landing after the hero button scrolls away
  useEffect(() => {
    if (p.stage !== 'landing' || !heroCta.current) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(heroCta.current);
    return () => io.disconnect();
  }, [p.stage]);

  const startQuiz = () => {
    push({ event: 'quiz_start' });
    update({ stage: 'exercise', ex: 0, exScores: [], skipQuiz: false });
  };
  const skipToForm = () => {
    push({ event: 'quiz_skip' });
    update({ stage: 'form', skipQuiz: true });
  };

  const finishExercise = (score: number | null, extra: Record<string, number> = {}) => {
    const exScores = [...p.exScores];
    exScores[p.ex] = score;
    push({ event: 'exercise_complete', n: p.ex + 1, score: score ?? 'skipped', ...extra });
    if (p.ex + 1 < EXERCISES.length) {
      setPraise(score === null ? 'Добре, рухаємося далі' : PRAISE[p.ex]);
      update({ ex: p.ex + 1, exScores });
    } else {
      writeStore('local', BASELINE_KEY, toScores(exScores));
      update({ stage: 'result', exScores });
    }
  };

  useEffect(() => {
    if (!praise) return;
    const t = setTimeout(() => setPraise(''), 1800);
    return () => clearTimeout(t);
  }, [praise]);

  const needEmail = channel === 'email';
  const canSubmit = !!channel && !!name.trim() && isPhoneValid && (!needEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // double-submission guard
    if (!canSubmit || !channel) return;
    setIsSubmitting(true);
    const params = new URLSearchParams(window.location.search);
    const id = (crypto.randomUUID?.() || String(Date.now())).replace(/-/g, '').slice(0, 12);
    const scoreLine = p.skipQuiz
      ? 'Розминку пропущено'
      : (Object.keys(SCALES) as (keyof Scores)[]).map((k) => `${SCALES[k].label} ${scores[k]}%`).join(', ');
    const qa = [
      `ip:${ipInfo.ip || 'unknown'}|country:${ipInfo.country || 'unknown'}`,
      `[FREE PRODUCT · АНГЛІЙСЬКА ЯК ФІТНЕС ДЛЯ МОЗКУ · ${SEGMENT}]`,
      `Розминка: ${scoreLine}`,
      `Рівень англійської: ${p.level || 'не вказано'}`,
      `Час на день: ${p.minutes || 'не вказано'}`,
      `Канал доставки: ${CHANNELS.find((c) => c.id === channel)?.label}`,
      `skip_quiz: ${p.skipQuiz}`,
      `Креатив (utm_content): ${params.get('utm_content') || 'не вказано'}`,
    ].join(' ||| ');

    const payload = {
      name: name.trim(),
      phone: rawPhone,
      email: email.trim(),
      qa,
      dialogueUrl: window.location.href,
      dialogueName: 'Free Product · Англійська як фітнес для мозку (7 днів)',
      dialogueId: DIALOGUE_ID,
      quiz_name: QUIZ_NAME,
      segment: SEGMENT,
      delivery_channel: channel,
      skip_quiz: p.skipQuiz,
      program_id: id,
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

    // The program opens on this page (day 1) — don't leave people waiting if the network hangs
    const fallbackTimer = setTimeout(() => {
      setCid(id);
      update({ stage: 'done' });
    }, 7000);
    try {
      const res = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        push({ event: 'form_success', channel, skip_quiz: p.skipQuiz });
        window.fbq?.('track', 'Lead');
      }
    } catch {
      /* the success screen still opens day 1 */
    }
    clearTimeout(fallbackTimer);
    setCid(id);
    update({ stage: 'done' });
  };

  const Exercise = EXERCISES[p.ex];
  const s = strengths(scores);

  return (
    <div className="page">
      <header className="topbar">
        <div className="col-narrow flex items-center justify-between h-14">
          <a href={basePath()} aria-label="JustSchool — на початок">
            <img src={logoBlack} alt="JustSchool" width={150} height={28} className="h-6 w-auto" />
          </a>
          {p.stage === 'exercise' && (
            <span className="text-[16px] font-semibold text-[var(--muted)]">
              Вправа {p.ex + 1} з {EXERCISES.length}
            </span>
          )}
        </div>
        {p.stage === 'exercise' && (
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${((p.ex + 1) / EXERCISES.length) * 100}%` }} />
          </div>
        )}
      </header>

      {/* ═══ LANDING ═══ */}
      {p.stage === 'landing' && (
        <>
          <section className="col-narrow hero">
            <span className="badge">{HERO.badge}</span>
            <h1 className="font-serif hero-title">{HERO.title}</h1>
            <p className="text-[17px] leading-relaxed text-[var(--muted)]">{HERO.subtitle}</p>
            <Rings scores={null} size={116} />
            <button ref={heroCta} id="hero-cta" type="button" className="btn btn--accent w-full" onClick={startQuiz}>
              {HERO.cta}
            </button>
            <button id="hero-skip" type="button" className="link-btn" onClick={skipToForm}>
              {HERO.skip}
            </button>
          </section>

          <div className="col-wide flex flex-col gap-16 pb-28 pt-10">
            <section aria-labelledby="week-title">
              <h2 id="week-title" className="section-title">
                Що вас чекає за 7 днів
              </h2>
              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {WEEK.map((d, i) => (
                  <li key={d.title} className="card p-5">
                    <span className="text-[16px] font-semibold text-[var(--teal)]">День {i + 1}</span>
                    <h3 className="font-serif text-[21px] mt-1">{d.title}</h3>
                    <p className="text-[var(--muted)] mt-1">{d.text}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="how-title">
              <h2 id="how-title" className="section-title">
                Як це працює
              </h2>
              <ol className="grid gap-3 md:grid-cols-3">
                {HOW.map((h, i) => (
                  <li key={h.title} className="card p-5 flex gap-4">
                    <span className="step-n">{i + 1}</span>
                    <div>
                      <h3 className="font-semibold text-[19px]">{h.title}</h3>
                      <p className="text-[var(--muted)] mt-1">{h.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="who-title" className="card p-6 md:p-8">
              <h2 id="who-title" className="font-serif text-[26px] mb-2">
                Для кого
              </h2>
              <p className="text-[19px] leading-relaxed">{FOR_WHOM}</p>
            </section>

            <section aria-labelledby="faq-title" className="max-w-[760px] w-full mx-auto">
              <h2 id="faq-title" className="section-title">
                Питання
              </h2>
              <div className="flex flex-col gap-2.5">
                {FAQ.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className="card">
                      <button type="button" aria-expanded={open} aria-controls={`faq-${i}`} onClick={() => setOpenFaq(open ? null : i)} className="w-full flex items-center justify-between gap-3 text-left font-semibold p-5 min-h-[60px] cursor-pointer">
                        {f.q}
                        <ChevronDown size={22} strokeWidth={2} aria-hidden="true" className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <p id={`faq-${i}`} className="px-5 pb-5 text-[var(--muted)] leading-relaxed">
                          {f.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card p-6 md:p-10 text-center flex flex-col items-center gap-4">
              <h2 className="font-serif text-[28px]">5 хвилин на день для себе</h2>
              <p className="text-[var(--muted)] max-w-[520px]">Почніть з розминки: три хвилини — і ви побачите свої три кільця.</p>
              <button id="final-cta" type="button" className="btn btn--accent w-full max-w-[420px]" onClick={startQuiz}>
                {HERO.cta}
              </button>
              <button type="button" className="link-btn" onClick={skipToForm}>
                {HERO.skip}
              </button>
            </section>

            <footer className="text-center text-[16px] text-[var(--muted)] flex flex-col items-center gap-2">
              <img src={logoBlack} alt="JustSchool" width={150} height={28} loading="lazy" className="h-6 w-auto" />
              <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
                Політика конфіденційності
              </a>
            </footer>
          </div>

          <div className={`sticky-cta ${showSticky ? 'is-on' : ''}`} aria-hidden={!showSticky}>
            <button type="button" tabIndex={showSticky ? 0 : -1} className="btn btn--accent w-full max-w-[528px]" onClick={startQuiz}>
              {HERO.cta}
            </button>
          </div>
        </>
      )}

      {/* ═══ WARM-UP ═══ */}
      {p.stage === 'exercise' && (
        <main className="col-narrow py-6 flex flex-col gap-5" key={p.ex}>
          {praise && (
            <p className="praise fade-in" role="status">
              <Sparkles size={20} strokeWidth={2} aria-hidden="true" /> {praise}
            </p>
          )}
          <h1 className="font-serif text-[30px] leading-tight">{EXERCISE_TITLES[p.ex]}</h1>
          <Exercise onDone={(score, extra) => finishExercise(score, extra)} />
          <button type="button" className="link-btn link-btn--small self-center" onClick={() => finishExercise(null)}>
            Пропустити вправу
          </button>
        </main>
      )}

      {/* ═══ RESULT + 2 QUESTIONS ═══ */}
      {p.stage === 'result' && (
        <main className="col-narrow py-6 flex flex-col gap-6">
          <h1 className="font-serif text-[32px] leading-tight">Ваші три кільця</h1>
          <div className="card p-5 flex flex-col gap-4">
            <Rings scores={scores} size={150} />
            <p className="text-[18px]">
              <b>Сильна сторона:</b> {s.strong}
            </p>
            <p className="text-[18px]">
              <b>Над чим попрацюємо:</b> {s.work}
            </p>
            <p className="text-[16px] text-[var(--muted)]">{DISCLAIMER}</p>
          </div>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="font-semibold text-[20px] mb-2">Як у вас з англійською?</legend>
            {LEVELS.map((l) => (
              <button key={l} type="button" aria-pressed={p.level === l} className={`choice choice--row ${p.level === l ? 'is-on' : ''}`} onClick={() => { update({ level: l }); setTimeout(() => document.getElementById('q-minutes')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150); }}>
                {l}
              </button>
            ))}
          </fieldset>
          <fieldset id="q-minutes" className="flex flex-col gap-2.5">
            <legend className="font-semibold text-[20px] mb-2">Скільки часу на день готові приділяти?</legend>
            <div className="grid grid-cols-3 gap-2.5">
              {MINUTES.map((m) => (
                <button key={m} type="button" aria-pressed={p.minutes === m} className={`choice choice--row justify-center ${p.minutes === m ? 'is-on' : ''}`} onClick={() => { update({ minutes: m }); setTimeout(() => document.getElementById('result-cta')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150); }}>
                  {m}
                </button>
              ))}
            </div>
          </fieldset>
          <button id="result-cta" type="button" className="btn btn--accent" disabled={!p.level || !p.minutes} onClick={() => update({ stage: 'form' })}>
            Отримати повну 7-денну програму →
          </button>
        </main>
      )}

      {/* ═══ FORM ═══ */}
      {p.stage === 'form' && (
        <main className="col-narrow py-6 flex flex-col gap-5">
          <h1 className="font-serif text-[30px] leading-tight">Куди надсилати щоденні вправи?</h1>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid gap-2.5" role="radiogroup" aria-label="Канал доставки">
              {CHANNELS.map((c) => {
                const Icon = CHANNEL_ICONS[c.id];
                const on = channel === c.id;
                return (
                  <button key={c.id} type="button" role="radio" aria-checked={on} disabled={isSubmitting} onClick={() => setChannel(c.id)} className={`choice choice--row gap-4 ${on ? 'is-on' : ''}`}>
                    <Icon size={26} strokeWidth={1.75} aria-hidden="true" className="text-[var(--teal)]" />
                    <span className="flex-1 text-left">
                      <span className="block font-semibold">{c.label}</span>
                      <span className="block text-[16px] text-[var(--muted)] font-normal">{c.note}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <label className="block">
              <span className="label">Імʼя</span>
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
              <span className="label">Email {needEmail ? '' : <span className="font-normal text-[var(--muted)]">— за бажанням</span>}</span>
              <input id="lead-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} required={needEmail} autoComplete="email" className="field disabled:opacity-50" />
            </label>
            <button id="lead-submit" type="submit" className="btn btn--accent" disabled={isSubmitting || !canSubmit}>
              {isSubmitting ? 'Відкриваємо доступ...' : 'Почати програму безкоштовно →'}
            </button>
            <p className="text-[16px] leading-snug text-[var(--muted)] text-center">
              Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних відповідно до{' '}
              <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
                Політики конфіденційності
              </a>
              .
            </p>
          </form>
        </main>
      )}

      {/* ═══ SUCCESS ═══ */}
      {p.stage === 'done' && (
        <main className="col-narrow py-10 flex flex-col gap-5" role="status">
          <h1 className="font-serif text-[32px] leading-tight">Програму відкрито. Перша вправа — вже зараз</h1>
          <a id="day1-link" className="btn btn--accent" href={`${basePath()}/day-1${cid ? `?cid=${cid}` : ''}`}>
            Почати день 1 →
          </a>
          <p className="text-[var(--muted)]">Наступні дні прийдуть у {channel ? CHANNEL_IN[channel] : 'обраний канал'} щодня.</p>
        </main>
      )}
    </div>
  );
}
