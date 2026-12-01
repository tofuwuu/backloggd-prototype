'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import GameCard from '@/components/GameCard';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import { getGame, recentlyLogged, shelf } from '@/lib/data';
import styles from './page.module.css';

export default function Home() {
  const [logging, setLogging] = useState(false);
  const [shelfGames, setShelfGames] = useState(shelf);
  const [justAdded, setJustAdded] = useState(null);
  const [toast, setToast] = useState(null);
  const [reopen, setReopen] = useState(null);
  const hero = getGame('hollow-knight-silksong');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('saved')) { const g = getGame(q.get('saved')); if (g) setTimeout(() => onLogged(g, { status: q.get('status') || 'playing' }, 'entry saved'), 250); }
    if (q.get('log') === '2') { try { setReopen(JSON.parse(sessionStorage.getItem('backloggd:draft'))); setLogging(true); } catch {} }
    if (q.toString()) window.history.replaceState(null, '', '/');
  }, []);

  // "log game": the game slots into the front of your shelf (neighbours shift over)
  const onLogged = (game, log, verb = 'logged') => {
    setShelfGames((s) => [game, ...s.filter((g) => g.id !== game.id)]);
    setJustAdded(game.id);
    setToast(`${verb} · ${game.title} · ${log.status}`);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <>
      <Header />
      <main className={`page ${styles.main}`}>
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className="t-title-semi-bold-36">your shelf</h2>
            <a href="#" className="t-title-semi-bold-underline-24">see all</a>
          </div>
          <div className={styles.shelf}>
            <img src={hero.cover} alt="" className={styles.shelfArt} />
            <div className={styles.shelfInfo}>
              <p className="t-title-semi-bold-48">{hero.title}</p>
              <p className="t-note-semi-bold-16">{hero.studio} / {hero.year}</p>
            </div>
            <ul className={styles.shelfRow}>
              {shelfGames.map((g) => (
                <li key={g.id} className={g.id === justAdded ? styles.slotIn : styles.slot}>
                  <GameCard game={g} size={120} showGenres={false} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className="t-title-semi-bold-36">jump back in</h2>
            <a href="#" className="t-title-semi-bold-underline-24">see all</a>
          </div>
          <div className={styles.row}>
            {recentlyLogged.slice(0, 6).map((g) => <GameCard key={g.id} game={g} href={`/game/${g.id}`} />)}
          </div>
        </section>
      </main>

      <LogButton onClick={() => setLogging(true)} />
      {logging && <LogEntryModal draft={reopen} onClose={() => { setLogging(false); setReopen(null); }} onLogged={onLogged} />}
      {toast && <p role="status" className={`t-note-semi-bold-16 ${styles.toast}`}>{toast}</p>}
    </>
  );
}
