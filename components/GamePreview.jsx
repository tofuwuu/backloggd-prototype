'use client';
import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Icon from './Icon';
import TrailerVideo, { CLIPS } from './TrailerVideo';
import { useShot } from '@/lib/shots';
import { getGame } from '@/lib/data';
import previews from '@/data/previews.json';
import styles from './GamePreview.module.css';

// card/game-detail: the hover preview of card/default-game (figma: hover → 0.6s → preview, dissolve 200ms in / 150ms out).
// Rendered in a portal, centred on top of the card, so row overflow can't clip it.
const avgFromHistogram = (h) => {
  if (!h?.length) return null;
  const total = h.reduce((a, b) => a + b, 0);
  return total ? (h.reduce((a, n, i) => a + n * (i + 1) * 0.5, 0) / total).toFixed(1) : null;
};

export function previewData(game) {
  const known = getGame(game.id) || {};
  const extra = previews.games[game.id] || {};
  return {
    title: game.title || known.title,
    genres: (game.genres || known.genres || []).slice(0, 3),
    // official non-cover art: a hero image, or an in-game screenshot for games that aren't on Steam
    hero: known.hero || extra.art,
    image: known.hero || extra.art || game.cover || known.cover,
    steam: extra.steam || known.steam, // optional steam app id, when the title search picks the wrong game
    studio: extra.studio || known.studio,
    year: extra.upcoming ? 'coming soon' : (extra.year || known.year),
    rating: extra.upcoming ? null : (extra.rating ?? known.rating ?? avgFromHistogram(known.histogram)),
    about: known.about || extra.about,
  };
}

export default function GamePreview({ game, anchor, open }) {
  const [shown, setShown] = useState(false);
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    if (!open || !anchor) { setShown(false); return; }
    const r = anchor.getBoundingClientRect();
    // Centred over the card itself, nudged in only where it would leave the viewport.
    // the height grows with the description, so it's re-measured once rendered (below)
    const W = 434, H = 396, M = 16;
    const left = Math.max(M, Math.min(r.left + r.width / 2 - W / 2, window.innerWidth - W - M));
    const top = Math.max(M, Math.min(r.top + r.height / 2 - H / 2, window.innerHeight - H - M));
    setPos({ left, top });
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [open, anchor]);
  // re-centre on the real height: longer descriptions make the card taller than 396
  useLayoutEffect(() => {
    if (!pos || !ref.current || !anchor) return;
    const h = ref.current.offsetHeight;
    if (h <= 396) return;
    const r = anchor.getBoundingClientRect(), M = 16;
    const top = Math.max(M, Math.min(r.top + r.height / 2 - h / 2, window.innerHeight - h - M));
    if (Math.abs(top - pos.top) > 1) setPos((p) => p && { ...p, top });
  }, [pos, anchor]);
  const d = previewData(game);
  // no clip and no hero art → an in-game screenshot from Steam instead of the cover
  const shot = useShot(d.title, d.steam, !!pos && !CLIPS[game.id] && !d.hero);
  if (!pos || typeof document === 'undefined') return null;
  return createPortal(
    <div ref={ref} className={`${styles.card} ${shown ? styles.in : ''}`} style={{ left: pos.left, top: pos.top }} role="tooltip" aria-hidden={!shown}
      onTransitionEnd={() => { if (!shown) setPos(null); }}>
      <div className={styles.art}><img src={d.image} alt="" />{shot && <img src={shot} alt="" className={styles.shot} />}<TrailerVideo id={game.id} active={open} /></div>
      <div className={styles.body}>
        <div className={styles.chips}>
          {d.genres.map((g) => <span key={g} className={`t-note-semi-bold-12 ${styles.chip} ${styles['g-' + g]}`}><Icon name={`genre-${g}`} size={16} />{g}</span>)}
        </div>
        <div className={styles.head}>
          <div className={styles.titles}>
            <p className="t-title-semi-bold-24">{d.title}</p>
            {(d.studio || d.year) && <p className="t-note-semi-bold-12">by {[d.studio, d.year].filter(Boolean).join(' / ')}</p>}
          </div>
          {d.rating && <span className={styles.rating}><Icon name="star-solid" size={24} /><span className="t-note-semi-bold-16">{d.rating}</span></span>}
        </div>
        {d.about && <p className={`t-body-regular-14 ${styles.about}`}>{d.about}</p>}
      </div>
    </div>,
    document.body,
  );
}
