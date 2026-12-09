'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import styles from './Motion.module.css';

// Motion from the Figma MOTION section (After Effects exports, green background is part of the design):
//  · splash  (splash_loading_3) — first open of the site, onboarding included; the panel slides up to reveal the page
//  · loading (loadinggg_2) — while something saves: the green fades in, the mark settles in, the squares turn twice and
//    come back to rest, then the panel lifts away like the splash does to reveal what's next; also a small tile for inline spots

// loadinggg_2: one cycle of the squares is 23 frames @ 24fps
export const TILE_CYCLE_MS = (23 / 24) * 1000;

// The loading mark is a transparent animated WebP cut from the loadinggg_2 export (two turns, rest to rest,
// 1932ms per loop), so it sits straight on the brand green with no box or edge around it. Each showing gets a
// fresh object URL from one cached download, so the animation always starts from its first frame.
export const MARK_MS = 1932;
let markBlob;
export function useLoadingMark(on) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!on) return;
    let u, live = true;
    markBlob = markBlob || fetch('/motion/loading.webp').then((r) => r.blob());
    markBlob.then((b) => { if (live) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => {});
    return () => { live = false; if (u) URL.revokeObjectURL(u); setUrl(null); };
  }, [on]);
  return url;
}

const LoadingCtx = createContext(() => Promise.resolve());
export const useLoading = () => useContext(LoadingCtx);
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function MotionProvider({ children }) {
  const [load, setLoad] = useState(null); // { id, resolve, out }
  const loadRef = useRef(null); loadRef.current = load;
  // loading(work?): the panel comes down and the mark turns. Without `work` the caller's promise resolves and the
  // panel lifts right away (the next state renders underneath). With `work` (e.g. navigate home and wait for the
  // shelf), the panel stays put until that's done, so nothing in between ever flashes, then lifts to reveal it.
  const loading = useCallback((work) => new Promise((resolve) => {
    if (reduced()) { setTimeout(async () => { if (work) await work(); resolve(); }, 300); return; }
    setLoad({ id: Date.now(), resolve, work });
  }), []);
  const finish = useCallback(async () => {
    const l = loadRef.current; if (!l || l.out || l.busy) return;
    const lift = () => {
      setLoad((cur) => (cur && cur.id === l.id ? { ...cur, out: true } : cur));
      setTimeout(() => { setLoad((cur) => (cur && cur.id === l.id ? null : cur)); window.dispatchEvent(new CustomEvent('backloggd:revealed')); }, 260 + 480);
    };
    if (l.work) {
      setLoad({ ...l, busy: true });
      try { await l.work(); } catch {}
      lift(); setTimeout(() => l.resolve(), 260 + 480);
    } else {
      lift(); setTimeout(() => l.resolve(), 120);
    }
  }, []);
  // fetch the mark once, early, so it's ready the moment the panel lands
  useEffect(() => { const t = setTimeout(() => { markBlob = markBlob || fetch('/motion/loading.webp').then((r) => r.blob()); }, 1500); return () => clearTimeout(t); }, []);
  // the panel comes down, then the mark shows; once it has turned twice the work resolves and the panel goes on down
  const [landed, setLanded] = useState(null);
  const mark = useLoadingMark(!!landed && landed === load?.id);
  useEffect(() => {
    if (!mark || !load || load.out || load.busy) return;
    const t = setTimeout(finish, MARK_MS + 120);
    return () => clearTimeout(t);
  }, [mark, load, finish]);
  useEffect(() => { if (!load || load.out || load.busy) return; const t = setTimeout(finish, 4800); return () => clearTimeout(t); }, [load, finish]); // never hang if the mark can't load
  return (
    <LoadingCtx.Provider value={loading}>
      {children}
      <Splash />
      {load && (
        <div className={`${styles.cover} ${load.out ? styles.lift : ''}`} role="status" aria-label="loading"
          onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLanded(load.id); }}>
          {mark && <img key={mark} className={styles.mark} src={mark} alt="" />}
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
