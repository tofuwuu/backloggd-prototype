'use client';
import Link from 'next/link';
import { use } from 'react';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import { getGame, friendJournal } from '@/lib/data';
import styles from '@/app/journal/journal.module.css';

// 2.2.0 Entry Detail — a friend's public journal entry (read-only)
export default function JunoJournal({ params }) {
  const { id } = use(params);
  const g = getGame(id), j = friendJournal(id);
  if (!g || !j) return <><Header /><main className="page"><p>No public journal for this game.</p></main></>;
  return (
    <>
      <Header />
      <main className={`page ${styles.page}`}>
        <div className={styles.top}>
          <Link href={`/game/${g.id}`} className="t-title-semi-bold-24" style={{ color: 'var(--brand-lavender)' }}>← {g.title}</Link>
          <p className={`t-note-semi-bold-16 ${styles.meta}`}><span>{j.user}'s journal</span><span>entry 4 of {j.entries}</span><span>{j.date}</span></p>
          <span className="t-note-semi-bold-16"><Icon name="globe" size={20} /> public</span>
        </div>
        <div className={styles.body}>
          <aside className={styles.sidebar}>
            <img src={g.cover} alt={g.title} className={styles.cover} />
            <p className="t-title-semi-bold-36">{g.title} <span className={`t-note-semi-bold-16 ${styles.muted}`}>{g.year}</span></p>
            <dl className={styles.summary}>
              <div><dt className="t-title-semi-bold-24">status:</dt><dd className={`t-note-semi-bold-16 ${styles.status} ${styles.completed}`}>{j.status}</dd></div>
              <div><dt className="t-title-semi-bold-24">rating:</dt><dd className={styles.stars}>{[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star-full" size={24} />)}</dd></div>
              <div><dt className="t-title-semi-bold-24">platform:</dt><dd className="t-note-bold-24">{j.platform}</dd></div>
              <div><dt className="t-title-semi-bold-24">duration:</dt><dd className="t-note-bold-24">{j.hours} hours</dd></div>
            </dl>
          </aside>
          <section className={styles.editor} style={{ minHeight: 0 }}>
            <div className={styles.writing}>
              <h1 className="t-title-semi-bold-36" style={{ margin: 0 }}>{j.title}</h1>
              <hr className={styles.divider} />
              <p className="t-body-regular-24" style={{ margin: 0, lineHeight: '34px' }}>{j.body}</p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
