'use client';
import styles from './DateMenu.module.css';

// date menu inside input/dropdown type=date: quick picks (input/date-chip) + a month grid.
const TODAY = new Date(2026, 10, 30); // prototype "today": nov 30, 2026
const label = (d) => {
  const diff = Math.round((TODAY - d) / 864e5);
  if (diff === 0) return 'today';
  if (diff === 1) return 'yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toLowerCase();
};

export default function DateMenu({ value, pick }) {
  const y = TODAY.getFullYear(), m = TODAY.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(y, m, i + 1))];
  return (
    <div className={styles.menu}>
      <div className={styles.chips}>
        {['today', 'yesterday'].map((q) => (
          <button type="button" key={q} className={`t-note-semi-bold-12 ${styles.chip} ${value === q ? styles.on : ''}`} onClick={() => pick(q)}>{q}</button>
        ))}
      </div>
      <p className={`t-note-semi-bold-12 ${styles.month}`}>{TODAY.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toLowerCase()}</p>
      <div className={styles.grid}>
        {['s', 'm', 't', 'w', 't', 'f', 's'].map((d, i) => <span key={i} className={`t-note-semi-bold-12 ${styles.wd}`}>{d}</span>)}
        {cells.map((d, i) => d
          ? <button type="button" key={i} className={`t-note-semi-bold-12 ${styles.day} ${label(d) === value ? styles.on : ''}`} disabled={d > TODAY} onClick={() => pick(label(d))}>{d.getDate()}</button>
          : <span key={i} />)}
      </div>
    </div>
  );
}
