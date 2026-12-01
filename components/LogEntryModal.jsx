'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import { games, recentlyLogged } from '@/lib/data';
import styles from './LogEntryModal.module.css';

export default function LogEntryModal({ onClose }) {
  const [step, setStep] = useState(1);
  const [game, setGame] = useState(null);
  const [query, setQuery] = useState('');
  const dialog = useRef(null);

  // Escape closes; focus moves into the modal when it opens
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    dialog.current?.querySelector('input, button')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? games.filter((g) => g.title.includes(q)) : recentlyLogged;
  }, [query]);

  const pick = (g) => { setGame(g); setStep(2); };

  return (
    <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="log-title" ref={dialog}>
        <header className={styles.header}>
          {step === 2 && (
            <button className={styles.iconBtn} onClick={() => setStep(1)} aria-label="back to step 1">
              <Icon name="arrow-left" size={36} />
            </button>
          )}
          <div className={styles.titles}>
            <span className="t-note-semi-bold-12">step {step} of 2</span>
            <h2 id="log-title" className="t-title-semi-bold-24">{step === 1 ? 'log entry' : 'log #03'}</h2>
          </div>
          <button className={styles.iconBtn} onClick={onClose} aria-label="close">
            <Icon name="close" size={36} />
          </button>
        </header>

        {step === 1 && (
          <div className={styles.body}>
            <label className={styles.search}>
              <span className="visually-hidden">Search all games</span>
              <input
                className="t-body-regular-18"
                placeholder="Search all games…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Icon name="search" />
            </label>

            <section className={styles.section}>
              <h3 className="t-note-semi-bold-12">{query ? `${results.length} results` : 'recently logged'}</h3>
              <div className={styles.grid}>
                {results.map((g) => (
                  <button key={g.id} className={styles.tile} onClick={() => pick(g)} aria-label={`log ${g.title}`}>
                    <img src={g.cover} alt="" />
                    <span className={styles.tileHover} aria-hidden="true"><Icon name="add" size={24} /></span>
                  </button>
                ))}
              </div>
              {results.length === 0 && <p className={`t-body-regular-14 ${styles.empty}`}>No games match “{query}”.</p>}
            </section>
          </div>
        )}

        {step === 2 && game && (
          <div className={styles.body}>
            <div className={styles.picked}>
              <img src={game.cover} alt="" />
              <div>
                <p className="t-title-semi-bold-24">{game.title} <span className={`t-note-semi-bold-12 ${styles.muted}`}>{game.year ?? ''}</span></p>
                <p className={`t-note-semi-bold-12 ${styles.muted}`}>{game.studio}</p>
              </div>
            </div>
            <p className={`t-body-regular-14 ${styles.muted}`}>Step 2 (status, rating, platform, hours, note, media) comes in the next push.</p>
          </div>
        )}
      </div>
    </div>
  );
}
