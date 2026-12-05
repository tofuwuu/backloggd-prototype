'use client';
import { Fragment, useEffect, useState } from 'react';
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
const initialShelf = home.shelf.items.filter((s) => s.status === 'playing').map((s) => ({ ...s, game: getGame(s.id) })).filter((s) => s.game);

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
    if (q.get('saved')) { const g = getGame(q.get('saved')); if (g) setTimeout(() => onLogged(g, { status: q.get('status') || 'playing' }, 'entry saved'), 250); }
    if (q.get('log') === '1') setLogging(true);
    if (q.get('log') === '2') { try { setReopen(JSON.parse(sessionStorage.getItem('backloggd:draft'))); setLogging(true); } catch {} }
    if (q.toString()) window.history.replaceState(null, '', '/');
    // loggd ai's "log today's session" opens the quick log right here
    const openLog = (e) => { setReopen({ gameId: e.detail.gameId }); setLogging(true); };
    window.addEventListener('backloggd:open-log', openLog);
    return () => window.removeEventListener('backloggd:open-log', openLog);
  }, []);

  // "log game": the game drops onto the front of your shelf
  const onLogged = (game, log, verb = 'logged') => {
    // playing → it lands at the front of the shelf; any other status takes it off the shelf
    const playing = log.status === 'playing';
    setShelf((s) => [...(playing ? [{ id: game.id, game, status: log.status, lastPlayed: iso(TODAY) }] : []), ...s.filter((x) => x.id !== game.id)]);
    setJustAdded(playing ? game.id : null);
    setToast(`${verb} · ${game.title} · ${log.status}`);
    setTimeout(() => setToast(null), 2600);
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
      {toast && <p role="status" className={`t-note-semi-bold-16 ${styles.toast}`}>{toast}</p>}
    </>
  );
}
