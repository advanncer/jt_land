import React, { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import { ASSOCIATION_ROUNDS, MEMORY_SECONDS, MEMORY_WORDS, RECALL_DISTRACTORS, SEQUENCE_ROUNDS, STROOP_COLORS, STROOP_ROUNDS } from './data';
import { ICONS, clamp, reducedMotion } from './lib';

type Done = (score: number, extra?: Record<string, number>) => void;
// Screen-reader names for pictures in «Знайдіть звʼязок»
const PICTURE_UK: Record<string, string> = { Sun: 'сонце', Umbrella: 'парасолька', Bike: 'велосипед', Glasses: 'окуляри', Camera: 'фотоапарат', Clock: 'годинник', Cat: 'кіт', Cloud: 'хмара', Fish: 'риба', Hammer: 'молоток', Key: 'ключ', TreePine: 'ялинка' };
const ICO = { strokeWidth: 1.75, 'aria-hidden': true } as const;

/** 1 · Запамʼятайте 6 слів (12-second bar, early «I remembered») */
export function MemoryExercise({ onDone }: { onDone: Done }) {
  const [phase, setPhase] = useState<'show' | 'hidden'>('show');
  const started = useRef(0);
  useEffect(() => {
    started.current = performance.now();
  }, []);
  useEffect(() => {
    if (phase !== 'show') return;
    const t = setTimeout(() => setPhase('hidden'), MEMORY_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [phase]);
  if (phase === 'hidden') {
    return (
      <div className="card p-6 text-center flex flex-col gap-4 items-center">
        <p className="text-xl font-semibold">Слова сховано.</p>
        <p className="text-[var(--muted)]">Перевіримо наприкінці розминки.</p>
        <button type="button" className="btn btn--primary w-full" onClick={() => onDone(100, { seconds: Math.round((performance.now() - started.current) / 1000) })}>
          Далі →
        </button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="timebar" aria-hidden="true">
        <span style={{ animationDuration: `${MEMORY_SECONDS}s` }} />
      </div>
      <ul className="grid grid-cols-2 gap-3">
        {MEMORY_WORDS.map((w) => {
          const Icon = ICONS[w.icon];
          return (
            <li key={w.en} className="card p-4 flex flex-col items-center gap-1.5 text-center">
              <Icon size={36} {...ICO} className="text-[var(--teal)]" />
              <span className="text-xl font-bold" lang="en">
                {w.en}
              </span>
              <span className="text-[var(--muted)]">{w.uk}</span>
            </li>
          );
        })}
      </ul>
      <button type="button" className="btn btn--primary" onClick={() => setPhase('hidden')}>
        Я запамʼятав(ла)
      </button>
    </div>
  );
}

/** 2 · Колір чи слово? (no per-round timer, total time is measured) */
export function StroopExercise({ onDone }: { onDone: Done }) {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const correct = useRef(0);
  const t0 = useRef(0);
  const begin = (e: React.MouseEvent) => {
    setStarted(true);
    t0.current = e.timeStamp;
  };
  const pick = (id: string, at: number) => {
    if (id === STROOP_ROUNDS[round].ink) correct.current += 1;
    if (round + 1 < STROOP_ROUNDS.length) return setRound(round + 1);
    const avgMs = (at - t0.current) / STROOP_ROUNDS.length;
    const accuracy = correct.current / STROOP_ROUNDS.length;
    const speed = Math.max(0, Math.min(1, (6000 - avgMs) / 4500)); // ≤1.5 s → full, ≥6 s → 0
    onDone(clamp(accuracy * 80 + speed * 20), { correct: correct.current, avg_ms: Math.round(avgMs) });
  };
  const color = (id: string) => STROOP_COLORS.find((c) => c.id === id)!;

  if (!started) {
    return (
      <div className="card p-5 flex flex-col gap-4">
        <p>Ви побачите слово-колір, написане <b>іншим</b> кольором. Натисніть колір, яким слово <b>написане</b>, а не те, що в ньому сказано.</p>
        <div className="stroop-card">
          <span lang="en" style={{ color: color('yellow').ink }}>
            RED
          </span>
        </div>
        <p className="text-[var(--muted)]">Тут правильна відповідь — YELLOW: слово RED написане жовтим.</p>
        <button type="button" className="btn btn--primary" onClick={begin}>
          Почати — 6 раундів
        </button>
      </div>
    );
  }
  const r = STROOP_ROUNDS[round];
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[var(--muted)] text-center">
        Раунд {round + 1} з {STROOP_ROUNDS.length} · яким кольором написано?
      </p>
      <div className="stroop-card" aria-live="polite">
        <span lang="en" style={{ color: color(r.ink).ink }}>
          {color(r.word).label}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {STROOP_COLORS.map((c) => (
          <button key={c.id} type="button" className="btn btn--outline gap-3" onClick={(ev) => pick(c.id, ev.timeStamp)} lang="en">
            <span className="w-5 h-5 rounded-full border border-black/20" style={{ background: c.ink }} aria-hidden="true" />
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** 3 · Знайдіть звʼязок (mnemonic hint after each answer) */
export function AssociationExercise({ onDone }: { onDone: Done }) {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const correct = useRef(0);
  const r = ASSOCIATION_ROUNDS[round];
  const pick = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === r.answer) correct.current += 1;
  };
  const next = () => {
    if (round + 1 < ASSOCIATION_ROUNDS.length) {
      setRound(round + 1);
      setPicked(null);
    } else onDone(clamp((correct.current / ASSOCIATION_ROUNDS.length) * 100), { correct: correct.current });
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[var(--muted)] text-center">
        Раунд {round + 1} з {ASSOCIATION_ROUNDS.length} · оберіть картинку до слова
      </p>
      <p className="text-center text-4xl font-bold font-serif" lang="en">
        {r.word}
      </p>
      <div className="grid grid-cols-3 gap-3">
        {r.options.map((o) => {
          const Icon = ICONS[o];
          const isAnswer = picked && o === r.answer;
          return (
            <button
              key={o}
              type="button"
              aria-label={PICTURE_UK[o] || o}
              onClick={() => pick(o)}
              className={`choice aspect-square ${isAnswer ? 'is-correct' : ''} ${picked === o && o !== r.answer ? 'is-picked' : ''}`}
            >
              <Icon size={44} {...ICO} />
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="hint fade-in" role="status">
          <Lightbulb size={22} {...ICO} className="shrink-0 text-[var(--accent-text)]" />
          <p>
            <b lang="en">{r.word}</b> — {r.uk}. {r.hint}
          </p>
        </div>
      )}
      {picked && (
        <button type="button" className="btn btn--primary" onClick={next}>
          {round + 1 < ASSOCIATION_ROUNDS.length ? 'Добре! Ще один раунд →' : 'Далі →'}
        </button>
      )}
    </div>
  );
}

/** 4 · Продовжіть ряд */
export function SequenceExercise({ onDone }: { onDone: Done }) {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const correct = useRef(0);
  const r = SEQUENCE_ROUNDS[round];
  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    if (o === r.answer) correct.current += 1;
    setTimeout(
      () => {
        if (round + 1 < SEQUENCE_ROUNDS.length) {
          setRound(round + 1);
          setPicked(null);
        } else onDone(clamp((correct.current / SEQUENCE_ROUNDS.length) * 100), { correct: correct.current });
      },
      reducedMotion() ? 600 : 1300,
    );
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[var(--muted)] text-center">
        Раунд {round + 1} з {SEQUENCE_ROUNDS.length} · що далі?
      </p>
      <p className="card p-5 text-center text-2xl font-semibold" lang="en">
        {r.items.join(', ')}, …
      </p>
      <div className="grid gap-3">
        {r.options.map((o) => (
          <button key={o} type="button" onClick={() => pick(o)} className={`choice choice--row ${picked && o === r.answer ? 'is-correct' : ''}`} lang="en">
            {o}
            {picked && o === r.answer && <Check size={22} strokeWidth={2.5} aria-hidden="true" />}
          </button>
        ))}
      </div>
      {picked && (
        <p className="text-center text-[var(--muted)] fade-in" role="status">
          {r.note}
        </p>
      )}
    </div>
  );
}

/** 5 · Повернемося до слів: 12 cards, pick the 6 from exercise 1 */
export function RecallExercise({ onDone }: { onDone: Done }) {
  const [cards] = useState(() => {
    const all = [...MEMORY_WORDS, ...RECALL_DISTRACTORS];
    // fixed interleave so the order is stable across reloads
    return [0, 6, 1, 7, 8, 2, 3, 9, 10, 4, 11, 5].map((i) => all[i]);
  });
  const [sel, setSel] = useState<string[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const toggle = (en: string) => result === null && setSel((s) => (s.includes(en) ? s.filter((x) => x !== en) : [...s, en]));
  const target = MEMORY_WORDS.map((w) => w.en);
  const check = () => {
    const hits = sel.filter((x) => target.includes(x)).length;
    setResult(hits);
  };
  const finish = () => {
    const hits = result || 0;
    const misses = sel.length - hits;
    onDone(clamp(15 + 85 * Math.max(0, (hits - misses * 0.5) / target.length)), { remembered: hits, extra_picks: misses });
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[var(--muted)] text-center">Позначте слова, які були на початку. Можна кілька.</p>
      <ul className="grid grid-cols-3 gap-2.5">
        {cards.map((w) => {
          const on = sel.includes(w.en);
          const was = result !== null && target.includes(w.en);
          return (
            <li key={w.en}>
              <button type="button" aria-pressed={on} onClick={() => toggle(w.en)} className={`choice choice--word ${on ? 'is-on' : ''} ${was ? 'is-correct' : ''}`}>
                <span lang="en" className="font-semibold">
                  {w.en}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {result === null ? (
        <button type="button" className="btn btn--primary" disabled={sel.length === 0} onClick={check}>
          Перевірити
        </button>
      ) : (
        <>
          <p className="card p-4 text-center text-xl font-semibold fade-in" role="status">
            Ви запамʼятали {result} з {target.length}
          </p>
          <button type="button" className="btn btn--primary" onClick={finish}>
            Подивитися результат →
          </button>
        </>
      )}
    </div>
  );
}

