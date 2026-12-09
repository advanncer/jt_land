import React, { useState, useEffect } from 'react';
import PhoneInput from './PhoneInput';
import { STEPS, QuizStep, StepOption } from './data';
import logoEvo from './assets/logo-evo.svg';
import logoJustSchool from './ds/assets/logo-horizontal-black.svg';

const COMPANY = 'EVO';
const QUIZ_NAME = 'eng-adult-b2b-evo';
const LAST_QUESTION = 11;
const LOADER_STEP = 12;
const FORM_STEP = 13;
const SUCCESS_STEP = 14;

const isEmailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

// ─── Small presentational pieces ───────────────────────────
function PrimaryButton({
  children,
  disabled,
  onClick,
  type = 'button',
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="w-full sm:w-auto sm:min-w-[260px] px-8 py-4 rounded-full bg-[var(--evo-ink)] hover:bg-[var(--evo-ink-hover)] text-white font-semibold text-base transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
    >
      {children}
    </button>
  );
}

function StepHeading({ data }: { data: QuizStep }) {
  return (
    <div className="space-y-3">
      <h2 className="text-[26px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.02em]">
        {data.question || data.title}
      </h2>
      {data.subtitle && (
        <p className="text-[15px] text-[var(--evo-muted)] leading-relaxed">{data.subtitle}</p>
      )}
    </div>
  );
}

function OptionRow({
  index,
  option,
  selected,
  multi,
  onClick,
}: {
  index: number;
  option: StepOption;
  selected: boolean;
  multi?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group w-full flex items-center gap-4 px-5 py-4 rounded-[14px] text-left border transition-colors cursor-pointer ${
        selected
          ? 'border-[var(--evo-ink)] bg-[var(--evo-soft)]'
          : 'border-[var(--evo-line)] bg-white hover:border-[var(--evo-line-strong)]'
      }`}
    >
      <span className="text-xs font-semibold tabular-nums text-[var(--evo-muted)] w-5 shrink-0">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-[15px] sm:text-base">{option.label}</span>
        {option.desc && (
          <span className="block text-[13px] text-[var(--evo-muted)] mt-0.5 leading-snug">
            {option.desc}
          </span>
        )}
      </span>
      <span
        className={`w-5 h-5 shrink-0 flex items-center justify-center border transition-colors ${
          multi ? 'rounded-[5px]' : 'rounded-full'
        } ${
          selected
            ? 'border-[var(--evo-ink)] bg-[var(--evo-ink)] text-white'
            : 'border-[var(--evo-line-strong)] group-hover:border-[var(--evo-ink)]'
        }`}
      >
        {selected && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
            <path d="M1.5 5.2L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </button>
  );
}

const inputClass =
  'w-full px-4 py-3.5 text-base font-medium rounded-[14px] border border-[var(--evo-line-strong)] focus:border-[var(--evo-ink)] outline-none bg-white transition-colors disabled:opacity-50';

export default function App() {
  // ─── State ───────────────────────────────────────────────
  // 0 = Hero, 1..11 = Questions, 12 = Loader, 13 = Final Form, 14 = Success
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [multiAnswers, setMultiAnswers] = useState<Record<number, string[]>>({});
  const [scheduleDays, setScheduleDays] = useState<string[]>([]);
  const [scheduleTimes, setScheduleTimes] = useState<string[]>([]);
  const [otherGoal, setOtherGoal] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rawPhone, setRawPhone] = useState('');
  const [isPhoneValid, setIsPhoneValid] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(0);
  const [geoCountry, setGeoCountry] = useState('UA');
  const [animKey, setAnimKey] = useState(0);
  const [ipInfo, setIpInfo] = useState<{ ip?: string; country?: string }>({});

  // ─── GEO detection & URL leadType ────────────────────────
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has('leadType')) {
        url.searchParams.set('leadType', 'english-for-adults');
        window.history.replaceState({}, '', url.toString());
      }
    } catch {}

    fetch('https://ipinfo.io/json')
      .then(r => r.json())
      .then(d => {
        setIpInfo(d);
        if (d?.country) setGeoCountry(d.country);
      })
      .catch(() => {});
  }, []);

  const current = STEPS.find(s => s.id === step);

  // ─── GTM step tracking ───────────────────────────────────
  useEffect(() => {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({
      event: 'quiz_step_reach',
      quiz_name: QUIZ_NAME,
      step_number: step,
      step_type: current?.type || (step === SUCCESS_STEP ? 'success' : 'unknown'),
      step_title: current?.question || current?.title || 'unknown',
    });
  }, [step, current]);

  // ─── Loader animation ────────────────────────────────────
  useEffect(() => {
    if (step !== LOADER_STEP) return;
    setLoaderProgress(0);
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setLoaderProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          timeout = setTimeout(() => goTo(FORM_STEP), 450);
          return 100;
        }
        return Math.min(prev + 1.6, 100);
      });
    }, 35);
    return () => {
      clearInterval(interval);
      if (timeout) clearTimeout(timeout);
    };
  }, [step]);

  // ─── Navigation ──────────────────────────────────────────
  const goTo = (next: number) => {
    setAnimKey(k => k + 1);
    setStep(next);
    window.scrollTo(0, 0);
  };
  const advance = () => goTo(step + 1);
  const back = () => {
    if (step <= 0 || isSuccess) return;
    goTo(step === FORM_STEP ? LAST_QUESTION : step - 1);
  };

  const pickSingle = (stepId: number, opt: StepOption) => {
    setAnswers(prev => ({ ...prev, [stepId]: opt.label }));
    if (opt.value !== 'other') goTo(stepId + 1);
  };

  const toggleIn = (list: string[], label: string) =>
    list.includes(label) ? list.filter(x => x !== label) : [...list, label];

  const toggleMulti = (stepId: number, label: string) =>
    setMultiAnswers(prev => ({ ...prev, [stepId]: toggleIn(prev[stepId] || [], label) }));

  // ─── Form submit ─────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // double submission guard
    if (!isPhoneValid || !name.trim() || !isEmailValid(email)) return;

    setIsSubmitting(true);

    const ipString = `ip:${ipInfo.ip || 'unknown'}|country:${ipInfo.country || 'unknown'}`;
    const goalText =
      answers[7] === 'Інше' && otherGoal.trim() ? `Інше: ${otherGoal.trim()}` : answers[7] || '';

    const qaParts = [
      ipString,
      `ПІБ співробітника: ${name.trim()}`,
      `Контактний телефон: ${rawPhone}`,
      `Email співробітника: ${email.trim()}`,
      `Інтенсивність навчання: ${answers[4] || 'Не вказано'}`,
      `Зручні дні для занять: ${scheduleDays.length ? scheduleDays.join(', ') : 'Не вказано'}`,
      `Зручний час для занять: ${scheduleTimes.length ? scheduleTimes.join(', ') : 'Не вказано'}`,
      `Поточний рівень англійської: ${answers[6] || 'Не вказано'}`,
      `Основна мета вивчення: ${goalText || 'Не вказано'}`,
      `Ситуації використання англійської: ${(multiAnswers[8] || []).join(', ') || 'Не вказано'}`,
      `Навички для покращення: ${(multiAnswers[9] || []).join(', ') || 'Не вказано'}`,
      `Побажання щодо викладача: ${answers[10] || 'Не вказано'}`,
      `Напрям навчання: ${answers[11] || 'Не вказано'}`,
    ];

    const urlParams = new URLSearchParams(window.location.search);
    const payload = {
      name: name.trim(),
      phone: rawPhone,
      email: email.trim(),
      qa: qaParts.join(' ||| '),
      dialogueUrl: window.location.href,
      dialogueName: 'JustSchool x EVO B2B Quiz',
      dialogueId: 'b2b_evo',
      utm_source: urlParams.get('utm_source') || 'evo',
      utm_medium: urlParams.get('utm_medium') || 'b2b_corporate',
      utm_campaign: urlParams.get('utm_campaign') || 'evo_english',
      utm_term: urlParams.get('utm_term'),
      utm_content: urlParams.get('utm_content'),
      leadType: urlParams.get('leadType') || 'english-for-adults',
      utm_subject: 'English',
      subject: 'English',
      lead_type: 'english-for-adults-b2b',
      Lead_type: 'english-for-adults-b2b',
      company: COMPANY,
      b2b: true,
      saveToGoogleSheets: true,
      skipEsputnik: true,
      skipCreatio: true,
      skipN8n: true,
      b2bData: {
        intensity: answers[4] || '',
        days: scheduleDays.join(', '),
        times: scheduleTimes.join(', '),
        level: answers[6] || '',
        goal: goalText,
        situations: (multiAnswers[8] || []).join(', '),
        skills: (multiAnswers[9] || []).join(', '),
        teacher: answers[10] || '',
        courseTrack: answers[11] || '',
        company: COMPANY,
      },
    };

    const finish = () => {
      setIsSuccess(true);
      goTo(SUCCESS_STEP);
    };
    // Never leave the employee stuck if the network hangs
    const fallback = setTimeout(finish, 7000);

    try {
      if ((window as any).fbq) (window as any).fbq('track', 'Lead');

      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        (window as any).dataLayer = (window as any).dataLayer || [];
        (window as any).dataLayer.push({ event: 'form_success', quiz_name: QUIZ_NAME });
      }
    } catch {
      // Show success screen even on network error so the user isn't stuck
    } finally {
      clearTimeout(fallback);
      finish();
      setIsSubmitting(false);
    }
  };

  const progress =
    step === 0 ? 0 : step > LAST_QUESTION ? 100 : Math.round((step / LAST_QUESTION) * 100);
  const showProgress = step > 0 && !isSuccess;

  // ─── Render a question step ──────────────────────────────
  const renderQuestion = (data: QuizStep) => {
    const id = data.id;

    if (data.type === 'text_input' || data.type === 'email_input') {
      const isEmail = data.type === 'email_input';
      const value = isEmail ? email : name;
      const valid = isEmail ? isEmailValid(email) : name.trim().length >= 2;
      return (
        <div className="space-y-8">
          <StepHeading data={data} />
          <input
            type={isEmail ? 'email' : 'text'}
            autoFocus
            autoComplete={isEmail ? 'email' : 'name'}
            aria-label={data.question}
            value={value}
            onChange={e => (isEmail ? setEmail(e.target.value) : setName(e.target.value))}
            onKeyDown={e => {
              if (e.key === 'Enter' && valid) advance();
            }}
            placeholder={data.placeholder}
            className={inputClass}
          />
          <PrimaryButton disabled={!valid} onClick={advance}>
            {data.cta}
          </PrimaryButton>
        </div>
      );
    }

    if (data.type === 'phone_input') {
      return (
        <div className="space-y-8">
          <StepHeading data={data} />
          <PhoneInput
            value={rawPhone}
            onChange={(raw, valid) => {
              setRawPhone(raw);
              setIsPhoneValid(valid);
            }}
            initialCountry={geoCountry}
          />
          <PrimaryButton disabled={!isPhoneValid} onClick={advance}>
            {data.cta}
          </PrimaryButton>
        </div>
      );
    }

    if (data.type === 'schedule') {
      const ready = scheduleDays.length > 0 && scheduleTimes.length > 0;
      return (
        <div className="space-y-8">
          <StepHeading data={data} />
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--evo-muted)]">
              Дні тижня
            </div>
            <div className="flex flex-wrap gap-2">
              {data.days?.map(d => {
                const sel = scheduleDays.includes(d.label);
                return (
                  <button
                    key={d.value}
                    type="button"
                    aria-pressed={sel}
                    onClick={() => setScheduleDays(prev => toggleIn(prev, d.label))}
                    className={`px-4 py-2.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                      sel
                        ? 'border-[var(--evo-ink)] bg-[var(--evo-ink)] text-white'
                        : 'border-[var(--evo-line)] bg-white hover:border-[var(--evo-line-strong)]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--evo-muted)]">
              Час
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {data.timeSlots?.map(t => {
                const sel = scheduleTimes.includes(t.label);
                return (
                  <button
                    key={t.value}
                    type="button"
                    aria-pressed={sel}
                    onClick={() => setScheduleTimes(prev => toggleIn(prev, t.label))}
                    className={`px-5 py-4 rounded-[14px] border text-left transition-colors cursor-pointer ${
                      sel
                        ? 'border-[var(--evo-ink)] bg-[var(--evo-soft)]'
                        : 'border-[var(--evo-line)] bg-white hover:border-[var(--evo-line-strong)]'
                    }`}
                  >
                    <div className="font-semibold text-[15px]">{t.label}</div>
                    <div className="text-[13px] text-[var(--evo-muted)] mt-0.5 tabular-nums">{t.time}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <PrimaryButton disabled={!ready} onClick={advance}>
            {data.cta}
          </PrimaryButton>
        </div>
      );
    }

    if (data.type === 'multi') {
      const selected = multiAnswers[id] || [];
      return (
        <div className="space-y-8">
          <StepHeading data={data} />
          <div className="space-y-2">
            {data.options?.map((opt, i) => (
              <OptionRow
                key={opt.value}
                index={i}
                option={opt}
                multi
                selected={selected.includes(opt.label)}
                onClick={() => toggleMulti(id, opt.label)}
              />
            ))}
          </div>
          <PrimaryButton disabled={selected.length === 0} onClick={advance}>
            {data.cta}
          </PrimaryButton>
        </div>
      );
    }

    // choice / choice_with_other
    return (
      <div className="space-y-8">
        <StepHeading data={data} />
        <div className="space-y-2">
          {data.options?.map((opt, i) => (
            <OptionRow
              key={opt.value}
              index={i}
              option={opt}
              selected={answers[id] === opt.label}
              onClick={() => pickSingle(id, opt)}
            />
          ))}
        </div>
        {data.type === 'choice_with_other' && answers[id] === 'Інше' && (
          <div className="space-y-4">
            <input
              type="text"
              autoFocus
              aria-label="Опишіть вашу мету"
              value={otherGoal}
              onChange={e => setOtherGoal(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && otherGoal.trim()) advance();
              }}
              placeholder="Опишіть вашу мету..."
              className={inputClass}
            />
            <PrimaryButton disabled={!otherGoal.trim()} onClick={advance}>
              Продовжити →
            </PrimaryButton>
          </div>
        )}
      </div>
    );
  };

  const loader = STEPS[LOADER_STEP];
  const form = STEPS[FORM_STEP];
  const hero = STEPS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--evo-page)] text-[var(--evo-ink)] selection:bg-[var(--evo-ink)] selection:text-white">
      {/* ─── Header ─── */}
      <header className="w-full sticky top-0 z-40 bg-white/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {step > 0 && !isSuccess && (
              <button
                type="button"
                onClick={back}
                aria-label="Назад"
                className="w-9 h-9 -ml-2 flex items-center justify-center rounded-full hover:bg-[var(--evo-soft)] transition-colors cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M11 4L6 9L11 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            <div className="flex items-center gap-3">
              <img src={logoEvo} alt="EVO" className="h-[18px] sm:h-5 w-auto" />
              <span className="text-[var(--evo-line-strong)] text-sm font-medium" aria-hidden="true">
                ×
              </span>
              <img src={logoJustSchool} alt="JustSchool" className="h-5 sm:h-6 w-auto" />
            </div>
          </div>

          {step > 0 && step <= LAST_QUESTION && !isSuccess && (
            <span className="text-xs font-semibold tabular-nums text-[var(--evo-muted)]">
              {String(step).padStart(2, '0')} / {LAST_QUESTION}
            </span>
          )}
        </div>
        <div className="w-full h-px bg-[var(--evo-line)]">
          {showProgress && (
            <div
              className="h-px transition-[width] duration-300 ease-out bg-[var(--evo-ink)]"
              style={{ width: `${progress}%` }}
            />
          )}
        </div>
      </header>

      {/* ─── Main ─── */}
      <main className="w-full flex-1 flex flex-col">
        <div
          key={animKey}
          className={`step-enter w-full mx-auto px-5 sm:px-8 ${
            step === 0 ? 'max-w-5xl py-14 sm:py-24' : 'max-w-2xl py-10 sm:py-16'
          }`}
        >
          {/* ════ HERO ════ */}
          {step === 0 && (
            <div className="space-y-14 sm:space-y-20">
              <div className="space-y-8 max-w-3xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--evo-muted)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                  Корпоративна програма для команди EVO
                </div>
                <h1 className="text-[38px] leading-[1.05] sm:text-[64px] sm:leading-[1.02] font-semibold tracking-[-0.035em]">
                  Англійська, що&nbsp;працює на&nbsp;ваш розвиток
                </h1>
                <p className="text-base sm:text-lg text-[var(--evo-muted)] leading-relaxed max-w-xl">
                  {hero.subtitle}
                </p>
                <div className="space-y-3">
                  <PrimaryButton onClick={advance}>{hero.cta} →</PrimaryButton>
                  <div className="text-[13px] text-[var(--evo-muted)]">
                    11 питань · близько 2 хвилин
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-[var(--evo-line)]">
                {[
                  {
                    n: '01',
                    t: 'Свій трек',
                    d: 'Business English, розмовна практика або англійська для IT та Product',
                  },
                  {
                    n: '02',
                    t: 'Гнучкий графік',
                    d: 'Уроки вранці, в обід або ввечері — під ваш робочий ритм',
                  },
                  {
                    n: '03',
                    t: 'Викладач під вас',
                    d: 'Україномовний викладач або native speaker на вибір',
                  },
                ].map((f, i) => (
                  <div
                    key={f.n}
                    className={`pt-6 pb-2 sm:pr-8 ${i > 0 ? 'sm:pl-8 sm:border-l border-[var(--evo-line)]' : ''} ${
                      i > 0 ? 'border-t sm:border-t-0 border-[var(--evo-line)] mt-6 sm:mt-0' : ''
                    }`}
                  >
                    <div className="text-xs font-semibold tabular-nums text-[var(--evo-muted)]">{f.n}</div>
                    <div className="mt-3 text-lg font-semibold tracking-[-0.01em]">{f.t}</div>
                    <div className="mt-1.5 text-[15px] text-[var(--evo-muted)] leading-relaxed">{f.d}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════ QUESTIONS 1..11 ════ */}
          {step >= 1 && step <= LAST_QUESTION && current && renderQuestion(current)}

          {/* ════ LOADER ════ */}
          {step === LOADER_STEP && (
            <div className="space-y-10 py-6" role="status" aria-live="polite">
              <div className="space-y-3">
                <div className="text-sm font-semibold tabular-nums text-[var(--evo-muted)]">
                  {Math.round(loaderProgress)}%
                </div>
                <h2 className="text-[26px] sm:text-[34px] font-semibold leading-[1.15] tracking-[-0.02em]">
                  {loader.title}
                </h2>
                <p className="text-[15px] text-[var(--evo-muted)]">{loader.subtitle}</p>
              </div>
              <div className="w-full h-0.5 bg-[var(--evo-line)] overflow-hidden rounded-full">
                <div
                  className="h-full bg-[var(--evo-ink)] transition-[width] duration-150"
                  style={{ width: `${loaderProgress}%` }}
                />
              </div>
              <ul className="space-y-4">
                {loader.points?.map((pt, i) => {
                  const done = loaderProgress >= (i + 1) * 23;
                  return (
                    <li
                      key={pt}
                      className={`flex items-center gap-3 text-[15px] transition-opacity duration-300 ${
                        done ? 'opacity-100' : 'opacity-35'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                          done
                            ? 'bg-[var(--evo-ink)] border-[var(--evo-ink)] text-white'
                            : 'border-[var(--evo-line-strong)]'
                        }`}
                      >
                        {done && (
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                            <path d="M1.5 5.2L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      {pt}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* ════ FINAL FORM ════ */}
          {step === FORM_STEP && (
            <div className="space-y-10">
              <StepHeading data={form} />

              <dl className="grid grid-cols-2 border-t border-l border-[var(--evo-line)] text-sm">
                {[
                  ['Рівень', answers[6] || 'Визначимо на уроці'],
                  ['Інтенсивність', answers[4] || '—'],
                  ['Напрям', answers[11] || '—'],
                  ['Дні', scheduleDays.length ? scheduleDays.join(', ') : 'Гнучко'],
                ].map(([k, v]) => (
                  <div key={k} className="p-4 border-r border-b border-[var(--evo-line)]">
                    <dt className="text-xs text-[var(--evo-muted)]">{k}</dt>
                    <dd className="mt-1 font-semibold leading-snug">{v}</dd>
                  </div>
                ))}
              </dl>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="f-name" className="block text-[13px] font-semibold mb-2">
                    ПІБ
                  </label>
                  <input
                    id="f-name"
                    type="text"
                    required
                    autoComplete="name"
                    disabled={isSubmitting}
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Прізвище, ім’я, по батькові"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="phone-input" className="block text-[13px] font-semibold mb-2">
                    Телефон
                  </label>
                  <PhoneInput
                    value={rawPhone}
                    disabled={isSubmitting}
                    onChange={(raw, valid) => {
                      setRawPhone(raw);
                      setIsPhoneValid(valid);
                    }}
                    initialCountry={geoCountry}
                  />
                </div>
                <div>
                  <label htmlFor="f-email" className="block text-[13px] font-semibold mb-2">
                    Email
                  </label>
                  <input
                    id="f-email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={isSubmitting}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className={inputClass}
                  />
                </div>

                <div className="pt-3 space-y-4">
                  <PrimaryButton
                    type="submit"
                    disabled={isSubmitting || !name.trim() || !isPhoneValid || !isEmailValid(email)}
                  >
                    {isSubmitting ? 'Надсилаємо заявку...' : form.cta}
                  </PrimaryButton>
                  <p className="text-[13px] text-[var(--evo-muted)] leading-relaxed">
                    Дані використовуються лише для організації навчання в межах корпоративної
                    програми EVO × JustSchool.
                  </p>
                </div>
              </form>
            </div>
          )}

          {/* ════ SUCCESS ════ */}
          {step === SUCCESS_STEP && (
            <div className="space-y-10 py-4">
              <div className="w-14 h-14 rounded-full bg-[var(--evo-ink)] text-white flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                  <path d="M1.5 5.2L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="space-y-3">
                <h2 className="text-[30px] sm:text-[40px] font-semibold leading-[1.1] tracking-[-0.025em]">
                  Дякуємо, {name.trim().split(/\s+/)[1] || name.trim()}!
                </h2>
                <p className="text-base text-[var(--evo-muted)] leading-relaxed">
                  Анкету отримано. Ось що буде далі:
                </p>
              </div>
              <ol className="border-t border-[var(--evo-line)]">
                {[
                  <>
                    Методист JustSchool зв’яжеться з вами за номером{' '}
                    <span className="font-semibold">{rawPhone}</span> або на{' '}
                    <span className="font-semibold break-words">{email}</span>.
                  </>,
                  <>Узгодимо час вступного уроку згідно з вашими побажаннями.</>,
                  <>Ви отримаєте доступ до навчальної платформи JustSchool.</>,
                ].map((item, i) => (
                  <li key={i} className="flex gap-5 py-5 border-b border-[var(--evo-line)] text-[15px] leading-relaxed">
                    <span className="text-xs font-semibold tabular-nums text-[var(--evo-muted)] pt-1">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </main>

      {/* ─── Footer ─── */}
      <footer className="w-full border-t border-[var(--evo-line)]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] text-[var(--evo-muted)]">
          <div>© {new Date().getFullYear()} EVO × JustSchool</div>
          <div>Корпоративна програма навчання англійської</div>
        </div>
      </footer>
    </div>
  );
}
