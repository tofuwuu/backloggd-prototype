'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/AppState';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import Shelf from '@/components/home/Shelf';
import { Activity, Clips, Featured, GameRow, GenreRow, HiddenGems, Reviews } from '@/components/home/Sections';
import { getGame } from '@/lib/data';
import { TODAY } from '@/lib/today';
import home from '@/data/home.json';
import styles from './page.module.css';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// the shelf only holds games you're actively playing
// your shelf always holds exactly 10 games you're playing
const SHELF_SIZE = 10;
const withGame = (s) => ({ ...s, game: getGame(s.id) });
const initialShelf = home.shelf.items.filter((s) => s.status === 'playing').map(withGame).filter((s) => s.game).slice(0, SHELF_SIZE);
const reserve = (home.shelf.reserve || []).map(withGame).filter((s) => s.game);

// 0.0.0 Home, laid out 1:1 from the Figma frame
export default function Home() {
  const [logging, setLogging] = useState(false);
  const [shelf, setShelf] = useState(initialShelf);
  const [justAdded, setJustAdded] = useState(null);
  const [toast, setToast] = useState(null);
  const [reopen, setReopen] = useState(null);

  useEffect(() => {
    try { sessionStorage.setItem('backloggd:home', '/'); } catch {}
    const q = new URLSearchParams(window.location.search);
    if (q.get('saved')) {
      const g = getGame(q.get('saved'));
      const covered = !!document.querySelector('[role="status"][aria-label="loading"]');
      if (g && q.get('fly') && !covered) { // straight from the editor: the game slides onto the shelf
        onLogged(g, { status: q.get('status') || 'playing' }, 'entry saved', true);
      } else if (g && q.get('fly')) { // a long entry: the loading panel finishes first, then the game slides onto the shelf
        // never start while any part of the panel is still on screen: wait for it to be gone, then a short beat
        let done = false;
        const land = () => {
          if (done) return;
          if (document.querySelector('[role="status"][aria-label="loading"]')) { setTimeout(land, 50); return; }
          done = true; setTimeout(() => onLogged(g, { status: q.get('status') || 'playing' }, 'entry saved', true), 150);
        };
        window.addEventListener('backloggd:revealed', land, { once: true }); setTimeout(land, 1600);
      } else if (g) { // wait for the loading panel to slide away, then the game drops onto the shelf
        let done = false; const land = () => { if (done) return; done = true; setTimeout(() => onLogged(g, { status: q.get('status') || 'playing' }, 'entry saved'), 80); };
        window.addEventListener('backloggd:revealed', land, { once: true }); setTimeout(land, 1600);
      }
    }
    if (q.get('log') === '1') setLogging(true);
    if (q.get('log') === '2') { try { setReopen(JSON.parse(sessionStorage.getItem('backloggd:draft'))); setLogging(true); } catch {} }
    if (q.toString()) window.history.replaceState(null, '', '/');
    // loggd ai's "log today's session" opens the quick log right here
    const openLog = (e) => { setReopen({ gameId: e.detail.gameId }); setLogging(true); };
    window.addEventListener('backloggd:open-log', openLog);
    return () => window.removeEventListener('backloggd:open-log', openLog);
  }, []);

  // "log game": the game drops onto the front of your shelf
  const { removeLatestEntry } = useApp();
  const shelfRef = useRef(shelf); shelfRef.current = shelf;
  const toastTimer = useRef(null);
  const showToast = (t, ms = 2600) => { clearTimeout(toastTimer.current); setToast(t); toastTimer.current = setTimeout(() => setToast(null), ms); };

  const onLogged = (game, log, verb = 'logged', fly = null) => {
    // playing → it lands at the front of the shelf; any other status takes it off the shelf
    const playing = log.status === 'playing';
    const before = shelfRef.current;
    const wasOn = before.some((x) => x.id === game.id);
    // already on the shelf: it stays in its spot (the ring turns to it); new: it joins at the front. Nothing else moves.
    // it always holds 10: a new game bumps the least recently played; a game that leaves is replaced by another you're playing
    setShelf((s) => {
      const entry = { id: game.id, game, status: log.status, lastPlayed: iso(TODAY) };
      if (!playing) {
        if (!s.some((x) => x.id === game.id)) return s;
        const rest = s.filter((x) => x.id !== game.id);
        const fill = reserve.find((r) => !rest.some((x) => x.id === r.id) && r.id !== game.id);
        return fill ? [...rest, fill] : rest;
      }
      if (s.some((x) => x.id === game.id)) return s.map((x) => (x.id === game.id ? { ...x, ...entry } : x));
      const oldest = [...s].sort((a, b) => String(a.lastPlayed || '').localeCompare(String(b.lastPlayed || '')))[0];
      return [entry, ...s.filter((x) => s.length < SHELF_SIZE || x !== oldest)];
    });
    setJustAdded(playing ? { id: game.id, at: Date.now(), fly } : null);
    // say where the game went, and offer an undo (puts the shelf back, and drops the entry if one was saved)
    const where = !playing && wasOn ? ' · moved off your shelf' : '';
    const undo = () => {
      setShelf(before); setJustAdded(null);
      if (verb === 'entry saved') removeLatestEntry(game.id);
      showToast({ text: `undone · ${game.title}` }, 1800);
    };
    const t = { text: `${verb} · ${game.title} · ${log.status}${where}`, undo };
    if (fly) setTimeout(() => showToast(t, 5000), 800); else showToast(t, 5000); // straight from the editor: the toast waits for the card to settle
  };

  const render = (key) => {
    switch (key) {
      case 'activity': return <Activity data={home.activity} />;
      case 'genres': return <GenreRow data={home.genres} />;
      case 'hiddenGems': return <HiddenGems data={home.hiddenGems} />;
      case 'clips': return <Clips data={home.clips} />;
      case 'reviews': return <Reviews data={home.reviews} />;
      case 'featured': return <Featured data={home.featured} />;
      default: return <GameRow row={home.rows[key]} />;
    }
  };

  return (
    <>
      <Header />
      <main className={`page ${styles.main}`}>
        <Shelf items={shelf} start={justAdded ? 0 : home.shelf.start} justAdded={justAdded}
          onLog={(g) => { setReopen({ gameId: g.id }); setLogging(true); }} />
        <div className={styles.sections}>
          {home.order.map((key) => (
            <Fragment key={key}>
              {key !== 'featured' && <hr className={styles.divider} />}
              {render(key)}
            </Fragment>
          ))}
        </div>
      </main>
      <Footer />

      <LogButton open={logging} onClick={() => { if (logging) { setLogging(false); setReopen(null); } else setLogging(true); }} />
      {logging && <LogEntryModal key={reopen?.gameId || 'new'} draft={reopen} onClose={() => { setLogging(false); setReopen(null); }} onLogged={onLogged} />}
      {toast && <p role="status" className={`t-note-semi-bold-16 ${styles.toast}`}>{toast.text}
        {toast.undo && <button className={styles.undo} onClick={toast.undo}>undo</button>}</p>}
    </>
  );
}
