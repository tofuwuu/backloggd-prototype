'use client';
import { useEffect, useState } from 'react';
import Icon from '../Icon';
import { TODAY, shortDate } from '@/lib/today';
import styles from './Shelf.module.css';

const DAY = 864e5;
const played = (iso) => {
  if (!iso) return { ago: 'not started', date: '' };
  const d = new Date(`${iso}T00:00:00`);
  const n = Math.round((TODAY - d) / DAY);
  return { ago: n <= 0 ? 'played today' : n === 1 ? 'played yesterday' : `played ${n} days ago`, date: shortDate(d) };
};

// "your shelf": a turning row of shelf cards. Auto-advances; pause, or click a side card to bring it forward.
// Clicking the front card opens log entry for that game.
export default function Shelf({ items, start = 0, justAdded, onLog }) {
  const [active, setActive] = useState(start);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true); }, []);
  useEffect(() => { if (justAdded) setActive(0); }, [justAdded]);
  useEffect(() => {
    if (paused || n < 2) return;
    const t = setInterval(() => setActive((a) => (a + 1) % n), 3500);
    return () => clearInterval(t);
  }, [paused, n, active]);

  const cur = items[active];
  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <h2 className="t-title-semi-bold-36">your shelf</h2>
        <a href="#" onClick={(e) => e.preventDefault()} className={`t-title-semi-bold-underline-24 ${styles.seeAll}`}>see all</a>
      </div>
      <div className={styles.stage} aria-roledescription="carousel" aria-label="your shelf">
        <p className={`t-note-semi-bold-16 ${styles.title}`} aria-live="polite">{cur?.game.title}</p>
        <div className={styles.ring}>
          {items.map((it, i) => {
            let d = i - active;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const a = Math.abs(d);
            const p = played(it.lastPlayed);
            return (
              <div key={it.game.id} className={`${styles.slot} ${it.game.id === justAdded ? styles.arrive : ''}`} data-d={a > 2 ? 'far' : d}
                aria-hidden={a > 2}>
                <ShelfCard it={it} p={p} front={d === 0} onPick={() => setActive(i)} onLog={() => { setPaused(true); onLog?.(it.game); }} />
              </div>
            );
          })}
        </div>
        <button className={styles.pause} onClick={() => setPaused((x) => !x)} aria-label={paused ? 'play shelf' : 'pause shelf'}>
          <Icon name={paused ? 'play' : 'pause'} size={36} />
        </button>
        <p className={`t-note-semi-bold-16 ${styles.count}`}>{active + 1}/{n}</p>
      </div>
    </section>
  );
}

function ShelfCard({ it, p, front, onPick, onLog }) {
  const { game, status } = it;
  const inner = (
    <>
      {/* the shelf uses the Figma card art (taller source, cropped to its lower three quarters) when there is one */}
      <img src={game.shelfCover || game.cover} alt="" className={`${styles.cover} ${game.shelfCover ? styles.tall : ''}`} />
      <span className={styles.genres}>{game.genres.slice(0, 3).map((g) => <Icon key={g} name={`genre-${g}`} size={30} label={g} />)}</span>
      <span className={styles.tags}>
        <span className={styles.played}>{p.ago}</span>
        {p.date && <span className={styles.date}>{p.date}</span>}
      </span>
      <span className={styles.meta}>
        <span className={`${styles.status} ${styles[status]}`}>{status}</span>
        <span className={styles.name}>{game.title}</span>
      </span>
      <span className={styles.go}><Icon name="arrow-right" size={40} /></span>
    </>
  );
  return front
    // front card: clicking it opens log entry for that game (step 2)
    ? <button className={styles.card} onClick={onLog} aria-label={`log ${game.title}, ${status}`}>{inner}</button>
    : <button className={styles.card} onClick={onPick} tabIndex={-1} aria-label={`show ${game.title}`}>{inner}</button>;
}
