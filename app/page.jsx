'use client';
import { useState } from 'react';
import Header from '@/components/Header';
import GameCard from '@/components/GameCard';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import { getGame, recentlyLogged, shelf } from '@/lib/data';
import styles from './page.module.css';

export default function Home() {
  const [logging, setLogging] = useState(false);
  const hero = getGame('hollow-knight-silksong');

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
              {shelf.map((g) => <li key={g.id}><GameCard game={g} size={120} showGenres={false} /></li>)}
            </ul>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className="t-title-semi-bold-36">jump back in</h2>
            <a href="#" className="t-title-semi-bold-underline-24">see all</a>
          </div>
          <div className={styles.row}>
            {recentlyLogged.slice(0, 6).map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>
      </main>

      <LogButton onClick={() => setLogging(true)} />
      {logging && <LogEntryModal onClose={() => setLogging(false)} />}
    </>
  );
}
