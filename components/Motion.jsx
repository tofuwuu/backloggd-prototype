'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import styles from './Motion.module.css';

// Motion from the Figma MOTION section (After Effects exports, green background is part of the design):
//  · splash  (splash_loading_3) — first open of the site, onboarding included; the panel slides up to reveal the page
//  · loading (loadinggg_2) — while something saves: the green fades in, the mark settles in, the squares turn twice and
//    come back to rest, then the panel lifts away like the splash does to reveal what's next; also a small tile for inline spots

// loadinggg_2: one cycle of the squares is 23 frames @ 24fps
export const TILE_CYCLE_MS = (23 / 24) * 1000;

const LoadingCtx = createContext(() => Promise.resolve());
export const useLoading = () => useContext(LoadingCtx);
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function MotionProvider({ children }) {
  const [load, setLoad] = useState(null); // { id, resolve, out }
  const loadRef = useRef(null); loadRef.current = load;
  const loading = useCallback(() => new Promise((resolve) => {
    if (reduced()) { setTimeout(resolve, 300); return; }
    setLoad({ id: Date.now(), resolve });
  }), []);
  // the clip is exactly two turns of the squares, starting and ending on the resting mark. When it ends the work
  // resolves (so the next screen renders underneath), the mark holds a beat, then the panel lifts away.
  const finish = useCallback(() => {
    const l = loadRef.current; if (!l || l.out) return;
    setLoad({ ...l, out: true });
    setTimeout(() => l.resolve(), 120);
    setTimeout(() => setLoad((cur) => (cur && cur.id === l.id ? null : cur)), 120 + 260 + 480);
  }, []);
  useEffect(() => { if (!load || load.out) return; const t = setTimeout(finish, 4800); return () => clearTimeout(t); }, [load, finish]); // never hang if the video can't play
  return (
    <LoadingCtx.Provider value={loading}>
      {children}
      <Splash />
      {load && (
        <div className={`${styles.cover} ${load.out ? styles.lift : ''}`} role="status" aria-label="loading">
          {/* the squares start turning only once the mark has eased in, so the whole two turns are seen */}
          <video key={load.id} className={styles.mark} src="/motion/loading.mp4" poster="/motion/loading-poster.jpg" muted playsInline preload="auto"
            onAnimationEnd={(e) => { if (e.animationName.includes('markIn')) e.currentTarget.play().catch(finish); }} onEnded={finish} onError={finish} />
        </div>
      )}
    </LoadingCtx.Provider>
  );
}

// the small inline version (AI "thinking", saving inside the log modal)

// onCycles(n) fires once n full loops have actually played on screen (counted from first frame shown, so a slow load never cuts it short)
export function LoadingTile({ size = 40, loop = true, onEnded, cycles = 0, onCycles, className = '' }) {
  const t = useRef(null);
  useEffect(() => () => clearTimeout(t.current), []);
  const playing = () => { if (cycles && onCycles && !t.current) t.current = setTimeout(() => onCycles(cycles), cycles * TILE_CYCLE_MS + 80); };
  return <video className={`${styles.tile} ${className}`} style={{ width: size, height: size }} src="/motion/loading-tile.mp4" poster="/motion/loading-tile-poster.jpg"
    autoPlay muted playsInline loop={loop} onEnded={onEnded} onPlaying={playing} aria-hidden="true" />;
}

// splash: once per browser session, wherever you land. ?splash replays it. Click or any key skips.
function Splash() {
  const [run, setRun] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(null);
  useEffect(() => {
    // the inline <head> script already decided (it sees ?splash before pages tidy the URL)
    if (!document.documentElement.hasAttribute('data-splash')) return;
    try { sessionStorage.setItem('backloggd:seen-splash', '1'); } catch {}
    setRun(true);
  }, []); // first load only
  const reveal = useCallback(() => {
    clearTimeout(timer.current);
    setLeaving(true);
    document.documentElement.removeAttribute('data-splash');
    timer.current = setTimeout(() => { setRun(false); setLeaving(false); }, 520);
  }, []);
  useEffect(() => {
    if (!run) return;
    const skip = () => reveal();
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [run, reveal]);
  if (!run) return null;
  return (
    <div className={`${styles.splash} ${leaving ? styles.wipe : ''}`} onClick={reveal} role="presentation">
      <video className={styles.video} src="/motion/splash.mp4" poster="/motion/splash-poster.jpg" autoPlay muted playsInline
        onEnded={reveal} onError={reveal} />
    </div>
  );
}
