import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Mic, Sparkles, Volume2 } from 'lucide-react';
import PhoneInput from './PhoneInput';
import logoBlack from './ds/assets/logo-horizontal-black.svg';
import { AssociationExercise, MemoryExercise, RecallExercise, SequenceExercise, StroopExercise } from './Exercises';
import { EXERCISES } from './exerciseList';
import Rings from './Rings';
import { DAYS, DISCLAIMER, EXERCISE_TITLES, PRAISE, PRIVACY_URL } from './data';
import type { DayExercise } from './data';
import { DIALOGUE_ID, LEAD_TYPE, QUIZ_NAME, SEGMENT, canSpeak, fallbackUrl, push, readStore, speak, toScores } from './lib';
import type { Scores } from './lib';

const DAY_FLOW: Record<DayExercise, { title: string; parts: typeof EXERCISES }> = {
  memory: { title: 'Запамʼятайте слова', parts: [MemoryExercise, RecallExercise] },
  stroop: { title: 'Колір чи слово?', parts: [StroopExercise] },
  association: { title: 'Знайдіть звʼязок', parts: [AssociationExercise] },
  sequence: { title: 'Продовжіть ряд', parts: [SequenceExercise] },
};

export default function DayPage({ n }: { n: number }) {
  const day = DAYS[n - 1];
  const isFinal = n === 7;
  const flow = isFinal ? { title: '', parts: EXERCISES } : DAY_FLOW[day.exercise];
  const [part, setPart] = useState(0);
  const [exScores, setExScores] = useState<number[]>([]);
  const [exerciseDone, setExerciseDone] = useState(false);
  const [dayDone, setDayDone] = useState(false);
  const [speechOk] = useState(canSpeak);
  const [baseline] = useState(() => readStore<Scores>('local', 'bf_baseline'));
  const [showTrial, setShowTrial] = useState(false);

  useEffect(() => {
    push({ event: 'day_open', n });
    document.title = `День ${n} з 7 · Англійська як фітнес для мозку | JustSchool`;
  }, [n]);

  const onPartDone = (score: number) => {
    const next = [...exScores];
    next[part] = score;
    setExScores(next);
    if (part + 1 < flow.parts.length) setPart(part + 1);
    else setExerciseDone(true);
  };

  const completeDay = () => {
    if (dayDone) return;
    setDayDone(true);
    push({ event: 'day_complete', n });
  };

  const Part = flow.parts[part];
  const after = isFinal && exerciseDone ? toScores(exScores) : null;

  return (
    <div className="page">
      <header className="topbar">
        <div className="col-narrow flex items-center justify-between h-14">
          <img src={logoBlack} alt="JustSchool" width={150} height={28} className="h-6 w-auto" />
          <span className="text-[16px] font-semibold text-[var(--muted)]">День {n} з 7</span>
        </div>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${(n / 7) * 100}%` }} />
        </div>
      </header>

      <main className="col-narrow py-6 flex flex-col gap-6">
        <div>
          <h1 className="font-serif text-[32px] leading-tight">{day.title}</h1>
          <p className="text-[var(--muted)] mt-2">{day.intro}</p>
        </div>

        {/* Exercise */}
        <section aria-labelledby="ex-title" className="flex flex-col gap-4">
          <h2 id="ex-title" className="font-serif text-[24px]">
            {isFinal ? `Вправа ${Math.min(part + 1, 5)} з 5 · ${EXERCISE_TITLES[Math.min(part, 4)]}` : flow.title}
          </h2>
          {!exerciseDone ? (
            <Part key={part} onDone={(s) => onPartDone(s)} />
          ) : (
            <p className="praise fade-in" role="status">
              <Sparkles size={20} strokeWidth={2} aria-hidden="true" /> {isFinal ? PRAISE[4] : 'Чудово! Вправу виконано'}
            </p>
          )}
        </section>

        {/* Day 7: before / after */}
        {isFinal && after && (
          <section className="card p-5 flex flex-col gap-4" aria-labelledby="compare-title">
            <h2 id="compare-title" className="font-serif text-[24px]">
              Було / стало
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="font-semibold mb-2">День 1</p>
                {baseline ? <Rings scores={baseline} size={120} /> : <p className="text-[var(--muted)]">Результат першої розминки не збережено на цьому пристрої.</p>}
              </div>
              <div>
                <p className="font-semibold mb-2">Сьогодні</p>
                <Rings scores={after} size={120} />
              </div>
            </div>
            <p className="text-[16px] text-[var(--muted)]">{DISCLAIMER}</p>
          </section>
        )}

        {/* Words with audio */}
        <section aria-labelledby="words-title" className="flex flex-col gap-3">
          <h2 id="words-title" className="font-serif text-[24px]">
            Слова й фрази дня
          </h2>
          <ul className="flex flex-col gap-2.5">
            {day.words.map((w) => (
              <li key={w.en} className="card p-4 flex items-center justify-between gap-3">
                <span>
                  <span className="block text-[20px] font-semibold" lang="en">
                    {w.en}
                  </span>
                  <span className="block text-[var(--muted)]">{w.uk}</span>
                </span>
                {speechOk && (
                  <button type="button" className="btn btn--ghost shrink-0" onClick={() => speak(w.en)} aria-label={`Послухати: ${w.en}`}>
                    <Volume2 size={20} strokeWidth={2} aria-hidden="true" /> Послухати
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 flex flex-col gap-3" aria-labelledby="say-title">
          <h2 id="say-title" className="font-serif text-[22px] flex items-center gap-2">
            <Mic size={22} strokeWidth={1.75} aria-hidden="true" className="text-[var(--teal)]" /> Скажіть уголос
          </h2>
          <p className="text-[20px]" lang="en">
            {day.sayAloud}
          </p>
          {speechOk && (
            <button type="button" className="btn btn--ghost self-start" onClick={() => speak(day.sayAloud)}>
              <Volume2 size={20} strokeWidth={2} aria-hidden="true" /> Послухати спершу
            </button>
          )}
        </section>

        {!dayDone ? (
          <button id="day-done" type="button" className="btn btn--primary" onClick={completeDay}>
            День виконано
          </button>
        ) : (
          <p className="praise fade-in" role="status">
            <CheckCircle2 size={22} strokeWidth={2} aria-hidden="true" /> {isFinal ? 'Сім днів позаду. Ви молодець!' : `Готово! Завтра — день ${n + 1}.`}
          </p>
        )}

        {/* Day 7: certificate + trial lesson */}
        {isFinal && dayDone && (
          <section className="flex flex-col gap-4">
            <div className="certificate">
              <Award size={40} strokeWidth={1.5} aria-hidden="true" />
              <p className="font-serif text-[26px]">7 днів розминки</p>
              <p className="text-[var(--muted)]">Сертифікат JustSchool · програма «Англійська як фітнес для мозку»</p>
            </div>
            {!showTrial ? (
              <button
                id="trial-cta"
                type="button"
                className="btn btn--accent"
                onClick={() => {
                  push({ event: 'trial_cta_click' });
                  setShowTrial(true);
                }}
              >
                Безкоштовний пробний урок з викладачем →
              </button>
            ) : (
              <TrialForm />
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function TrialForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rawPhone, setRawPhone] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [geoCountry, setGeoCountry] = useState('UA');

  useEffect(() => {
    fetch('https://ipinfo.io/json')
      .then((r) => r.json())
      .then((d) => d?.country && setGeoCountry(d.country))
      .catch(() => undefined);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // double-submission guard
    if (!name.trim() || !email.trim() || !isPhoneValid) return;
    setIsSubmitting(true);
    const params = new URLSearchParams(window.location.search);
    const cleanEmail = email.trim();
    const payload = {
      name: name.trim(),
      phone: rawPhone,
      email: cleanEmail,
      qa: ['[FREE PRODUCT · ФІТНЕС ДЛЯ МОЗКУ · ДЕНЬ 7]', 'Запис на безкоштовний пробний урок після 7 днів', `cid: ${params.get('cid') || 'немає'}`, `Креатив (utm_content): ${params.get('utm_content') || 'не вказано'}`].join(' ||| '),
      dialogueUrl: window.location.href,
      dialogueName: 'Free Product · Фітнес для мозку · пробний урок (день 7)',
      dialogueId: DIALOGUE_ID,
      quiz_name: QUIZ_NAME,
      segment: SEGMENT,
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
    const fallback = fallbackUrl(cleanEmail);
    const timer = setTimeout(() => (window.location.href = fallback), 7000);
    let redirect = fallback;
    try {
      const res = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        push({ event: 'form_success', channel: 'trial_lesson', skip_quiz: false });
        window.fbq?.('track', 'Lead');
        const result = await res.json().catch(() => ({}));
        const uri = String(result?.redirectUri || '').trim();
        if (uri && !uri.includes('/uk/onboarding')) redirect = uri;
      }
    } catch {
      /* fallback redirect */
    }
    clearTimeout(timer);
    window.location.href = redirect;
  };

  return (
    <form onSubmit={submit} className="card p-5 flex flex-col gap-4">
      <h2 className="font-serif text-[24px]">Запис на пробний урок</h2>
      <label className="block">
        <span className="label">Імʼя</span>
        <input id="trial-name" type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting} required autoComplete="name" className="field disabled:opacity-50" />
      </label>
      <div>
        <label htmlFor="phone-input" className="label">
          Телефон
        </label>
        <PhoneInput onChange={(raw, valid) => { setRawPhone(raw); setIsPhoneValid(valid); }} initialCountry={geoCountry} disabled={isSubmitting} />
      </div>
      <label className="block">
        <span className="label">Email</span>
        <input id="trial-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} required autoComplete="email" className="field disabled:opacity-50" />
      </label>
      <button id="trial-submit" type="submit" className="btn btn--accent" disabled={isSubmitting || !name.trim() || !email.trim() || !isPhoneValid}>
        {isSubmitting ? 'Надсилаємо заявку...' : 'Записатися на пробний урок →'}
      </button>
      <p className="text-[16px] text-[var(--muted)] text-center">
        Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних відповідно до{' '}
        <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
          Політики конфіденційності
        </a>
        .
      </p>
    </form>
  );
}
