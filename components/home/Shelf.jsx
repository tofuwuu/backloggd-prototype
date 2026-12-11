'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { TODAY, shortDate } from '@/lib/today';
import { titleCase } from '@/lib/titleCase';
import styles from './Shelf.module.css';

const DAY = 864e5;
const played = (iso, added) => {
  if (!iso) return { ago: added ? 'added today' : 'not started', date: added ? shortDate(TODAY) : '' };
  const d = new Date(`${iso}T00:00:00`);
  const n = Math.round((TODAY - d) / DAY);
  return { ago: n <= 0 ? 'played today' : n === 1 ? 'played yesterday' : `played ${n} days ago`, date: shortDate(d) };
};

// Where a card sits by its distance from the front (d = 0). Whole steps are the Figma positions;
// anything in between is interpolated, so the ring can follow a drag continuously.
// [|d|, x, z, rotateY, brightness, opacity]
const STOPS = [
  [0, 0, 0, 0, 1, 1],
  [1, 385, -150, 24, 0.85, 1],
  [2, 600, -380, 58, 0.6, 1],
  [3, 700, -640, 82, 0.4, 0],
];
const STEP = 385; // px of drag per card, so the front card stays under the cursor
function place(d) {
  const a = Math.min(Math.abs(d), 3), s = Math.sign(d) || 1;
  const i = Math.min(Math.floor(a), 2), t = a - i, A = STOPS[i], B = STOPS[i + 1];
  const L = (k) => A[k] + (B[k] - A[k]) * t;
  return {
    transform: `translateX(${s * L(1)}px) translateZ(${L(2)}px) rotateY(${-s * L(3)}deg)`,
    filter: `brightness(${L(4)})`, opacity: L(5), zIndex: 10 - Math.round(a * 2),
  };
}
const wrap = (d, n) => { let x = ((d % n) + n) % n; if (x >= n / 2) x -= n; return x; };

// "your shelf": a turning ring of the games you're playing. It auto-advances; drag or flick it (or scroll
// sideways, or use the arrow keys) to spin it, click a side card to bring it forward, click the front card to log it.
export default function Shelf({ items, start = 0, justAdded, onLog }) {
  const n = items.length;
  const [pos, setPos] = useState(start);      // fractional: which card is at the front
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [held, setHeld] = useState(false);     // dragging or scrolling: cards follow without easing
  const stage = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const posRef = useRef(pos); posRef.current = pos;

  const active = n ? ((Math.round(pos) % n) + n) % n : 0;
  const goTo = useCallback((i) => setPos((p) => Math.round(p) + wrap(i - Math.round(p), n)), [n]);

  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true); }, []);
  // a logged game: turn the ring to it, then it settles in with the arrive bounce once it's at the front
  const [landing, setLanding] = useState(null);
  const itemsRef = useRef(items); itemsRef.current = items;
  useEffect(() => {
    if (!justAdded) return;
    const i = itemsRef.current.findIndex((x) => x.game.id === justAdded.id);
    if (i < 0) return;
    setPaused(true);
    const timers = [];
    if (justAdded.fly) {
      // from the editor: the game is placed at the front straight away (no turn) and its cover slides down into the slot
      setHeld(true); setPos(i); setLanding(justAdded.id);
      timers.push(setTimeout(() => setHeld(false), 60));
      timers.push(setTimeout(() => { setLanding(null); setPaused(false); }, 1000));
      return () => timers.forEach(clearTimeout);
    }
    const turns = Math.abs(wrap(i - posRef.current, itemsRef.current.length)) > 0.5;
    goTo(i);
    timers.push(setTimeout(() => setLanding(justAdded.id), turns ? 520 : 0));
    timers.push(setTimeout(() => { setLanding(null); setPaused(false); }, (turns ? 520 : 0) + 1100));
    return () => timers.forEach(clearTimeout);
  }, [justAdded, goTo]);
  useEffect(() => {
    if (paused || hover || held || n < 2) return;
    const t = setInterval(() => setPos((p) => Math.round(p) + 1), 3500);
    return () => clearInterval(t);
  }, [paused, hover, held, n, active]);

  // drag / flick: the drag only starts once the pointer has moved, so a plain click still clicks a card
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest(`.${styles.pause}`)) return;
    drag.current = { x: e.clientX, from: posRef.current, samples: [[e.timeStamp, posRef.current]], id: e.pointerId, on: false };
    moved.current = false;
  };
  const onPointerMove = (e) => {
    const g = drag.current;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x;
    if (!g.on) {
      if (Math.abs(dx) < 6) return;
      g.on = true; moved.current = true; setHeld(true);
      stage.current.setPointerCapture(e.pointerId);
    }
    const p = g.from - dx / STEP;
    g.samples.push([e.timeStamp, p]); if (g.samples.length > 6) g.samples.shift();
    setPos(p);
  };
  const onPointerUp = (e) => {
    const g = drag.current; drag.current = null;
    if (!g || !g.on) return;
    const [t0, p0] = g.samples[0], [t1, p1] = g.samples[g.samples.length - 1];
    const v = t1 > t0 ? (p1 - p0) / (t1 - t0) : 0;               // cards per ms
    const throwTo = posRef.current + Math.max(-3, Math.min(3, v * 260)); // a flick carries on a little
    setHeld(false);
    setPos(Math.round(throwTo));
    if (stage.current.hasPointerCapture?.(e.pointerId)) stage.current.releasePointerCapture(e.pointerId);
  };

  // sideways scroll (trackpads) spins it too; it settles on a card once the scrolling stops
  useEffect(() => {
    const el = stage.current;
    let settle;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      setHeld(true);
      setPos((p) => p + e.deltaX / STEP);
      clearTimeout(settle);
      settle = setTimeout(() => { setHeld(false); setPos((p) => Math.round(p)); }, 140);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => { el.removeEventListener('wheel', onWheel); clearTimeout(settle); };
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setPos((p) => Math.round(p) + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPos((p) => Math.round(p) - 1); }
  };

  const cur = items[active];
  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <h2 className="t-title-semi-bold-36">your shelf</h2>
        <a href="#" onClick={(e) => e.preventDefault()} className={`t-title-semi-bold-underline-24 ${styles.seeAll}`}>see all</a>
      </div>
      <div ref={stage} className={`${styles.stage} ${held ? styles.held : ''}`} aria-roledescription="carousel" aria-label="your shelf"
        tabIndex={0} onKeyDown={onKeyDown}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
        onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; } }}>
        <p key={cur?.game.id} className={`t-note-semi-bold-16 ${styles.title}`} aria-live="polite">{titleCase(cur?.game.title)}</p>
        {n === 0 && <p className={`t-body-regular-18 ${styles.empty}`}>Nothing in progress. Log a game as playing and it lands here.</p>}
        <div className={styles.ring}>
          {items.map((it, i) => {
            const d = wrap(i - pos, n);
            const front = Math.abs(d) < 0.5;
            return (
              <div key={it.game.id} data-shelf-id={it.game.id}
                className={`${styles.slot} ${it.game.id === landing ? styles.arrive : ''}`}
                style={place(d)} aria-hidden={Math.abs(d) > 2.5}>
                <ShelfCard it={it} p={played(it.lastPlayed, it.added)} front={front} live={front && !held}
                  onPick={() => goTo(i)} onLog={() => { setPaused(true); onLog?.(it.game); }} />
              </div>
            );
          })}
        </div>
        <button className={styles.pause} onClick={() => setPaused((x) => !x)} aria-label={paused ? 'play shelf' : 'pause shelf'}>
          <Icon name={paused ? 'play' : 'pause'} size={36} />
        </button>
        {n > 0 && <p className={`t-note-semi-bold-16 ${styles.count}`}>{active + 1}/{n}</p>}
      </div>
    </section>
  );
}

function ShelfCard({ it, p, front, live, onPick, onLog }) {
  const { game, status } = it;
  const ref = useRef(null);
  // the front card leans toward the cursor
  const tilt = (e) => {
    if (!live) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    ref.current.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  };
  const untilt = () => { ref.current?.style.setProperty('--ry', '0deg'); ref.current?.style.setProperty('--rx', '0deg'); };
  useEffect(() => { if (!live) untilt(); }, [live]);
  const inner = (
    <>
      {/* the shelf uses the Figma card art (taller source, cropped to its lower three quarters) when there is one */}
      <img src={game.shelfCover || game.cover} alt="" draggable={false} className={`${styles.cover} ${game.shelfCover ? styles.tall : ''}`} />
      <span className={styles.genres}>{game.genres.slice(0, 3).map((g) => <Icon key={g} name={`genre-${g}`} size={30} label={g} />)}</span>
      <span className={styles.tags}>
        <span className={styles.played}>{p.ago}</span>
        {p.date && <span className={styles.date}>{p.date}</span>}
      </span>
      <span className={styles.meta}>
        <span className={`${styles.status} ${styles[status]}`}>{status}</span>
        <span className={styles.name}>{game.title}</span>
      </span>
      {/* front card: hovering spells out what a click does */}
      <span className={styles.go}>{front && <span className={styles.goLabel}>log a session</span>}<span className={styles.goIcon}><Icon name="arrow-right" size={40} /></span></span>
    </>
  );
  return front
    // front card: clicking it opens log entry for that game (step 2)
    ? <button ref={ref} className={`${styles.card} ${styles.front}`} onClick={onLog} onPointerMove={tilt} onPointerLeave={untilt} aria-label={`log ${game.title}, ${status}`}>{inner}</button>
    : <button ref={ref} className={styles.card} onClick={onPick} tabIndex={-1} aria-label={`show ${game.title}`}>{inner}</button>;
}
