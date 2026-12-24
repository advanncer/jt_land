import { CAMPAIGN } from './data';
import type { Gift, Who } from './data';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

export const QUIZ_NAME = 'eng-ny-windows';
export const DIALOGUE_ID = 'ny_windows_2026';

export const push = (data: Record<string, unknown>) =>
  (window.dataLayer = window.dataLayer || []).push({ quiz_name: QUIZ_NAME, ...data });

/** Today's date in Kyiv as YYYY-MM-DD (not UTC) */
export const kyivToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(new Date());

const dayNumber = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5;
const pad = (n: number) => String(n).padStart(2, '0');

/** ISO date the window n opens on */
export const openDate = (n: number) => `${CAMPAIGN.year}-12-${pad(CAMPAIGN.firstDay + n - 1)}`;

const MONTH_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
/** «28 грудня» */
export const longDate = (iso: string) => `${+iso.slice(8, 10)} ${MONTH_GEN[+iso.slice(5, 7) - 1]}`;
/** «28.12» */
export const shortDate = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;

export interface Clock {
  /** 0 = before the first window, 1–8 = that window is today's, 9 = after 31.12 (all open) */
  day: number;
  ended: boolean;
  daysToNewYear: number;
  testing: boolean;
}

/** ?day=N (1–8) shows the landing as on day N — for testing */
export function getClock(): Clock {
  const q = Number(new URLSearchParams(window.location.search).get('day'));
  const testing = Number.isInteger(q) && q >= 1 && q <= 8;
  const today = testing ? openDate(q) : kyivToday();
  const t = dayNumber(today);
  const first = dayNumber(openDate(1));
  const raw = t - first + 1;
  const day = raw < 1 ? 0 : raw > 8 ? 9 : raw;
  const ended = !testing && !!CAMPAIGN.endDate && t > dayNumber(CAMPAIGN.endDate);
  const daysToNewYear = Math.max(0, dayNumber(`${CAMPAIGN.year + 1}-01-01`) - t);
  return { day, ended, daysToNewYear, testing };
}

export type WindowState = 'today' | 'past' | 'locked';
export const windowState = (n: number, day: number): WindowState => (n > day ? 'locked' : n === day ? 'today' : 'past');

/** 1 день / 2 дні / 5 днів */
export function daysWord(n: number) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'день';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'дні';
  return 'днів';
}

export function leadTypeFor(gift: Gift, who: Who, subject: Gift['subject']) {
  if (subject === 'math') return 'math-for-children';
  if (subject === 'programming') return 'programming-for-children';
  return who === 'child' ? 'english-for-children' : 'english-for-adults';
}

export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function fallbackUrl(email: string) {
  return email ? 'https://id.justschool.me/login?email=' + encodeURIComponent(email) : 'https://student.justschool.me/onboarding';
}
