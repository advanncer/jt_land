import { Apple, Armchair, Bike, BookOpen, Camera, Car, Cat, Citrus, Clock, Cloud, Coffee, Dog, DoorOpen, Fish, Glasses, Hammer, Key, Milk, Moon, Pen, Sun, Table, TreePine, Umbrella, Watch, Wheat } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SCALES } from './data';
import type { IconName, Scale } from './data';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

export const QUIZ_NAME = 'eng-adult-brain-fitness';
export const DIALOGUE_ID = 'brain_fitness_2026';
export const LEAD_TYPE = 'english-for-adults';
export const SEGMENT = 'brain-fitness-40';

export const push = (data: Record<string, unknown>) =>
  (window.dataLayer = window.dataLayer || []).push({ quiz_name: QUIZ_NAME, leadType: LEAD_TYPE, segment: SEGMENT, ...data });

export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const ICONS: Record<IconName, LucideIcon> = {
  Apple, Key, BookOpen, Armchair, Clock, Wheat, Citrus, DoorOpen, Pen, Table, Watch, Milk,
  Umbrella, Hammer, Glasses, Fish, Sun, Bike, Cloud, Moon, Camera, TreePine, Coffee, Car, Cat, Dog,
};

export type Scores = Record<Scale, number>;

// Storage helpers: every access in try/catch (private mode, blocked storage)
export function readStore<T>(store: 'session' | 'local', key: string): T | null {
  try {
    const raw = (store === 'session' ? sessionStorage : localStorage).getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export function writeStore(store: 'session' | 'local', key: string, value: unknown) {
  try {
    (store === 'session' ? sessionStorage : localStorage).setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function strengths(s: Scores) {
  const order = (Object.keys(s) as Scale[]).sort((a, b) => s[b] - s[a]);
  return { strong: SCALES[order[0]].label, work: SCALES[order[order.length - 1]].label };
}

/** Web Speech API, British English; returns false when unsupported */
export function speak(text: string) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = 0.9;
    const v = synth.getVoices().find((x) => x.lang === 'en-GB') || synth.getVoices().find((x) => x.lang.startsWith('en'));
    if (v) u.voice = v;
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}
export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export const fallbackUrl = (email: string) =>
  email ? `https://id.justschool.me/login?email=${encodeURIComponent(email)}` : 'https://student.justschool.me/onboarding';

export const basePath = () => (window.location.pathname.startsWith('/eng-adult/brain-fitness') ? '/eng-adult/brain-fitness' : '/brain');

/** Ring values from the five exercise scores (skipped → 50) */
export function toScores(ex: (number | null | undefined)[]): Scores {
  const v = (i: number) => (typeof ex[i] === 'number' ? (ex[i] as number) : 50);
  return { memory: v(4), attention: v(1), associations: Math.round((v(2) + v(3)) / 2) };
}
