import { SCALES } from './data';
import type { Scale } from './data';
import type { Scores } from './lib';

/** Three activity rings (outer → inner: memory, attention, associations) */
export default function Rings({ scores, size = 168, labels = true }: { scores: Scores | null; size?: number; labels?: boolean }) {
  const rings: { key: Scale; r: number }[] = [
    { key: 'memory', r: 70 },
    { key: 'attention', r: 54 },
    { key: 'associations', r: 38 },
  ];
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox="0 0 168 168" role="img" aria-label={scores ? rings.map((x) => `${SCALES[x.key].label} ${scores[x.key]}%`).join(', ') : 'Три кільця: памʼять, увага, асоціації'}>
        {rings.map(({ key, r }) => {
          const c = 2 * Math.PI * r;
          const v = scores ? scores[key] : 0;
          return (
            <g key={key} transform="rotate(-90 84 84)">
              <circle cx="84" cy="84" r={r} fill="none" stroke={SCALES[key].color} strokeOpacity="0.16" strokeWidth="12" />
              <circle
                cx="84"
                cy="84"
                r={r}
                fill="none"
                stroke={SCALES[key].color}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c * (1 - v / 100)}
                className="ring-arc"
              />
            </g>
          );
        })}
      </svg>
      {labels && (
        <ul className="flex flex-col gap-2">
          {rings.map(({ key }) => (
            <li key={key} className="flex items-center gap-2 text-[17px]">
              <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ background: SCALES[key].color }} />
              <span className="font-semibold">{SCALES[key].label}</span>
              {scores && <span className="text-[var(--muted)]">{scores[key]}%</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

