'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { openGame } from '@/lib/viewTransition';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import GamePreview, { previewData } from './GamePreview';
import { CLIPS } from './TrailerVideo';
import { prefetchShot } from '@/lib/shots';
import styles from './GameCard.module.css';

// card/default-game: cover + genre icons. Hover = lavender stroke + glow; after 0.6s the
// card/game-detail preview fades in above it (figma: hover → after 600ms → preview).
export default function GameCard({ game, size = 260, onClick, href, showGenres = true, preview = true }) {
  const Tag = href ? Link : onClick ? 'button' : 'div';
  const linked = href || onClick;
  const ref = useRef(null);
  const timer = useRef(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  // game links: the cover glides into the game page poster (plain clicks only; cmd/ctrl-click still opens a tab)
  const click = (e) => {
    if (onClick) return onClick(e);
    if (!href?.startsWith('/game/') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); leave();
    openGame(router, href, ref.current?.querySelector('img'));
  };
  const enter = () => {
    if (href?.startsWith('/game/')) router.prefetch(href); // so the page is ready the moment it's clicked
    if (!preview) return;
    const d = previewData(game); if (!CLIPS[game.id] && !d.hero) prefetchShot(d.title, d.steam);
    clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), 600); };
  const leave = () => { clearTimeout(timer.current); setOpen(false); };
  useEffect(() => {
    if (!open) return;
    const close = () => leave();
    window.addEventListener('scroll', close, { passive: true });
    return () => window.removeEventListener('scroll', close);
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <Tag ref={ref} className={styles.card} style={size ? { width: size, height: size } : undefined} onClick={linked ? click : undefined} href={href}
        aria-label={linked ? game.title : undefined} onMouseEnter={enter} onMouseLeave={leave} onFocus={enter} onBlur={leave}>
        <img src={game.cover} alt={linked ? '' : game.title} className={styles.cover} />
        {showGenres && (
          <span className={styles.genres}>
            {game.genres.slice(0, 3).map((g) => <Icon key={g} name={`genre-${g}`} size={24} label={g} />)}
          </span>
        )}
      </Tag>
      {preview && <GamePreview game={game} anchor={ref.current} open={open} />}
    </>
  );
}
