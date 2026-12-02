'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './Motion.module.css';

// Motion from the Figma MOTION section (After Effects exports, green background is part of the design):
//  · splash  (splash_loading_3) — first open of the site; the panel slides up to reveal the page
//  · logo    (02_LogoAnimation) — first open of onboarding, same slide-up reveal
//  · loading (splash_loading_2) — while something saves; also a small square tile for inline spots

const LoadingCtx = createContext(() => Promise.resolve());
export const useLoading = () => useContext(LoadingCtx);
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function MotionProvider({ children }) {
  const [load, setLoad] = useState(null); // { id, resolve }
  // full-screen loading: plays the 1.6s loading animation once, then resolves
  const loading = useCallback(() => new Promise((resolve) => {
    if (reduced()) { setTimeout(resolve, 300); return; }
    setLoad({ id: Date.now(), resolve });
  }), []);
  const done = () => { const r = load?.resolve; setLoad((l) => (l ? { ...l, leaving: true } : l)); setTimeout(() => { setLoad(null); r?.(); }, 200); };
  return (
    <LoadingCtx.Provider value={loading}>
      {children}
      <Splash />
      {load && (
        <div className={`${styles.cover} ${load.leaving ? styles.fadeOut : styles.fadeIn}`} role="status" aria-label="loading">
          <video key={load.id} className={styles.video} src="/motion/loading.mp4" poster="/motion/loading-poster.jpg" autoPlay muted playsInline onEnded={done} onError={done} />
        </div>
      )}
    </LoadingCtx.Provider>
  );
}

// the small inline version (AI "thinking", saving inside the log modal)
// loadinggg_2: one cycle of the squares is 23 frames @ 24fps
export const TILE_CYCLE_MS = (23 / 24) * 1000;

// onCycles(n) fires once n full loops have actually played on screen (counted from first frame shown, so a slow load never cuts it short)
export function LoadingTile({ size = 40, loop = true, onEnded, cycles = 0, onCycles, className = '' }) {
  const t = useRef(null);
  useEffect(() => () => clearTimeout(t.current), []);
  const playing = () => { if (cycles && onCycles && !t.current) t.current = setTimeout(() => onCycles(cycles), cycles * TILE_CYCLE_MS + 80); };
  return <video className={`${styles.tile} ${className}`} style={{ width: size, height: size }} src="/motion/loading-tile.mp4" poster="/motion/loading-tile-poster.jpg"
    autoPlay muted playsInline loop={loop} onEnded={onEnded} onPlaying={playing} aria-hidden="true" />;
}

// splash: once per browser session per entry (site / onboarding). ?splash replays it. Click or any key skips.
function Splash() {
  const path = usePathname();
  const [run, setRun] = useState(null); // 'splash' | 'logo'
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(null);
  useEffect(() => {
    // the inline <head> script already decided (it sees ?splash before pages tidy the URL)
    if (!document.documentElement.hasAttribute('data-splash')) return;
    const kind = path.startsWith('/onboarding') ? 'logo' : 'splash';
    try { sessionStorage.setItem(`backloggd:seen-${kind}`, '1'); } catch {}
    setRun(kind);
  }, []); // first load only
  const reveal = useCallback(() => {
    clearTimeout(timer.current);
    setLeaving(true);
    document.documentElement.removeAttribute('data-splash');
    timer.current = setTimeout(() => { setRun(null); setLeaving(false); }, 520);
  }, []);
  useEffect(() => {
    if (!run) return;
    const skip = () => reveal();
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [run, reveal]);
  if (!run) return null;
  const src = run === 'logo' ? '/motion/logo.mp4' : '/motion/splash.mp4';
  return (
    <div className={`${styles.splash} ${leaving ? styles.wipe : ''}`} onClick={reveal} role="presentation">
      <video className={styles.video} src={src} poster={`/motion/${run}-poster.jpg`} autoPlay muted playsInline
        onEnded={() => setTimeout(reveal, run === 'logo' ? 500 : 0)} onError={reveal} />
    </div>
  );
}
