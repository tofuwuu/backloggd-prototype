'use client';
import { useState } from 'react';
import styles from './Stats.module.css';

const W = 770, H = 218;
const WEEKS = [6, 9, 4, 11, 8, 13, 7, 10, 15, 12, 9, 17];
const MONTHS = ['jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const SHIFT = { adventure: [40, 35, 30, 32, 38, 36], combat: [30, 32, 38, 35, 30, 45], simulation: [15, 18, 12, 10, 12, 9], tactical: [10, 8, 12, 15, 12, 0], arcade: [5, 7, 8, 8, 8, 10] };
const DONE = [['completed', 14], ['playing', 6], ['shelved', 4], ['abandoned', 3]];
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const SLOTS = ['morning', 'midday', 'evening', 'late'];
const HEAT = [[0, 1, 3, 1], [0, 0, 4, 2], [0, 1, 3, 1], [0, 0, 5, 3], [0, 1, 4, 4], [2, 4, 5, 3], [3, 4, 3, 1]];
const TOP = [['baldur\'s gate 3', 86], ['elden ring', 64], ['stardew valley', 41], ['red dead redemption 2', 38], ['hollow knight', 27]];
const BACKLOG = [[4, 2], [3, 3], [6, 2], [2, 4], [5, 3], [3, 5]];

function Line() {
  const max = 18, x = (i) => 40 + (i * (W - 60)) / (WEEKS.length - 1), y = (v) => H - 28 - (v / max) * (H - 48);
  const d = WEEKS.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="hours played per week, last 12 weeks">
      {[0, 6, 12, 18].map((t) => <g key={t}><line x1="40" x2={W - 20} y1={y(t)} y2={y(t)} className={styles.grid} /><text x="30" y={y(t) + 4} className={styles.axis} textAnchor="end">{t}</text></g>)}
      <path d={`${d} L${x(WEEKS.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} className={styles.areaFill} />
      <path d={d} className={styles.line} />
      {WEEKS.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={i === WEEKS.length - 1 ? 5 : 3} className={styles.dot}><title>{`week ${i + 1}: ${v} hrs`}</title></circle>)}
      <text x="40" y={H - 6} className={styles.axis}>oct</text><text x={W - 20} y={H - 6} className={styles.axis} textAnchor="end">this week · 17 hrs</text>
    </svg>
  );
}

function Shift() {
  const keys = Object.keys(SHIFT), x = (i) => 40 + (i * (W - 60)) / (MONTHS.length - 1), y = (p) => 10 + (1 - p / 100) * (H - 40);
  let base = MONTHS.map(() => 0);
  const layers = keys.map((k) => {
    const top = base.map((b, i) => b + SHIFT[k][i]);
    const d = `M${top.map((t, i) => `${x(i)},${y(t)}`).join(' L')} L${base.map((b, i) => `${x(i)},${y(b)}`).reverse().join(' L')} Z`;
    base = top; return <path key={k} d={d} fill={`var(--genre-${k})`} opacity="0.9"><title>{k}</title></path>;
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="genre mix by month">
      {layers}
      {MONTHS.map((m, i) => <text key={m} x={x(i)} y={H - 8} className={styles.axis} textAnchor={i === 0 ? 'start' : i === MONTHS.length - 1 ? 'end' : 'middle'}>{m}</text>)}
    </svg>
  );
}

function Donut() {
  const total = DONE.reduce((a, [, n]) => a + n, 0), r = 70, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="completion rate">
      <g transform={`translate(130 ${H / 2}) rotate(-90)`}>
        {DONE.map(([s, n]) => { const len = (n / total) * c; const el = <circle key={s} r={r} fill="none" strokeWidth="28" stroke={`var(--status-${s})`} strokeDasharray={`${len - 2} ${c - len + 2}`} strokeDashoffset={-off}><title>{`${s}: ${n}`}</title></circle>; off += len; return el; })}
      </g>
      <text x="130" y={H / 2 - 2} textAnchor="middle" className={styles.big}>{`${Math.round((DONE[0][1] / total) * 100)}%`}</text>
      <text x="130" y={H / 2 + 18} textAnchor="middle" className={styles.axis}>completed</text>
      {DONE.map(([s, n], i) => (
        <g key={s} transform={`translate(300 ${40 + i * 40})`}>
          <rect width="16" height="16" y="-12" fill={`var(--status-${s})`} />
          <text x="28" className={styles.label}>{s}</text><text x="200" className={styles.label}>{`${n} games`}</text>
        </g>
      ))}
    </svg>
  );
}

function Heat() {
  const cw = (W - 110) / SLOTS.length, ch = (H - 30) / DAYS.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="when you play: day and time of day">
      {DAYS.map((d, r) => <text key={d} x="40" y={r * ch + ch / 2 + 4} className={styles.axis} textAnchor="end">{d}</text>)}
      {HEAT.map((row, r) => row.map((v, c) => (
        <rect key={`${r}-${c}`} x={60 + c * cw} y={r * ch} width={cw - 3} height={ch - 3} fill="var(--brand-lavender)" opacity={0.08 + v * 0.18}>
          <title>{`${DAYS[r]} ${SLOTS[c]}: ${v * 2} hrs`}</title>
        </rect>
      )))}
      {SLOTS.map((s, c) => <text key={s} x={60 + c * cw + cw / 2} y={H - 6} className={styles.axis} textAnchor="middle">{s}</text>)}
    </svg>
  );
}

function Top() {
  const max = TOP[0][1], bh = 28, gap = 14;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="top games by hours">
      {TOP.map(([g, h], i) => (
        <g key={g} transform={`translate(0 ${10 + i * (bh + gap)})`}>
          <text x="210" y={bh / 2 + 4} className={styles.label} textAnchor="end">{g}</text>
          <rect x="224" width={((W - 300) * h) / max} height={bh} fill="var(--brand-lavender)" opacity={1 - i * 0.12} />
          <text x={232 + ((W - 300) * h) / max} y={bh / 2 + 4} className={styles.label}>{`${h} hrs`}</text>
        </g>
      ))}
    </svg>
  );
}

function Backlog() {
  const bw = 34, step = (W - 80) / BACKLOG.length, max = 7, y = (v) => H - 28 - (v / max) * (H - 50);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="backlog added versus cleared by month">
      <line x1="40" x2={W - 20} y1={y(0)} y2={y(0)} className={styles.grid} />
      {BACKLOG.map(([a, c], i) => (
        <g key={i} transform={`translate(${60 + i * step} 0)`}>
          <rect y={y(a)} width={bw} height={y(0) - y(a)} fill="var(--status-backlog)"><title>{`${MONTHS[i]}: ${a} added`}</title></rect>
          <rect x={bw + 4} y={y(c)} width={bw} height={y(0) - y(c)} fill="var(--status-completed)"><title>{`${MONTHS[i]}: ${c} cleared`}</title></rect>
          <text x={bw + 2} y={H - 8} className={styles.axis} textAnchor="middle">{MONTHS[i]}</text>
        </g>
      ))}
      <g transform={`translate(${W - 210} 16)`}>
        <rect width="12" height="12" y="-10" fill="var(--status-backlog)" /><text x="18" className={styles.axis}>added</text>
        <rect x="90" width="12" height="12" y="-10" fill="var(--status-completed)" /><text x="108" className={styles.axis}>cleared</text>
      </g>
    </svg>
  );
}

const CARDS = [
  ['playtime over time', Line], ['genre shift', Shift], ['completion rate', Donut],
  ['when you play', Heat], ['top games by hours', Top], ['backlog health', Backlog],
];

// "your stats": six charts, each can be pinned to your public profile
export default function YourStats() {
  const [pinned, setPinned] = useState({ 'top games by hours': true });
  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <div className={styles.title}>
          <h2 className="t-title-semi-bold-24">your stats</h2>
          <p className={`t-note-semi-bold-12 ${styles.sub}`}>Private by default · toggle “Pin to profile” on any chart to show it publicly</p>
        </div>
        <button className={`t-note-semi-bold-12 ${styles.period}`}>This year ▾</button>
      </div>
      <div className={styles.grid2}>
        {CARDS.map(([name, Chart]) => (
          <article key={name} className={styles.card}>
            <div className={styles.cardHead}>
              <h3 className="t-title-semi-bold-16">{name}</h3>
              <label className={styles.pin}>
                <input type="checkbox" checked={!!pinned[name]} onChange={() => setPinned((p) => ({ ...p, [name]: !p[name] }))} />
                <span className={styles.switch} aria-hidden="true" />
                <span className="t-note-semi-bold-12">Pin to profile</span>
              </label>
            </div>
            <div className={styles.chart}><Chart /></div>
          </article>
        ))}
      </div>
    </section>
  );
}
