'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import Header from '@/components/Header';
import EntryCard from '@/components/EntryCard';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import Dropdown from '@/components/inputs/Dropdown';
import { useApp } from '@/components/AppState';
import { getGame, options } from '@/lib/data';
import styles from './list.module.css';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const monthKey = (d) => d.slice(0, 7);
const monthName = (k) => `${MONTHS[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`;

// 2.0.0 Journal: entries by month, filters, period summary, albums
export default function JournalList() {
  const { entries } = useApp();
  const [tab, setTab] = useState('all');
  const [status, setStatus] = useState(null);
  const [genre, setGenre] = useState(null);
  const [platform, setPlatform] = useState(null);
  const [logging, setLogging] = useState(false);

  const shown = useMemo(() => entries.filter((e) => {
    const g = getGame(e.gameId);
    return (!status || e.status === status) && (!genre || g.genres.includes(genre)) && (!platform || e.platform === platform);
  }), [entries, status, genre, platform]);
  const months = [...new Set(shown.map((e) => monthKey(e.date)))].sort().reverse();

  // period summary for the newest month
  const cur = entries.filter((e) => monthKey(e.date) === '2026-12');
  const hours = cur.reduce((a, e) => a + (Number(e.hours) || 0), 0);
  const games = new Set(cur.map((e) => e.gameId)).size;
  const done = cur.filter((e) => e.status === 'completed').length;
  const mix = {}; cur.forEach((e) => getGame(e.gameId).genres.forEach((g) => (mix[g] = (mix[g] || 0) + 1)));
  const mixTotal = Object.values(mix).reduce((a, b) => a + b, 0);

  const filters = (
    <div className={styles.filters}>
      <Dropdown label="status" value={status ?? 'status'} options={['all statuses', ...options.statuses.map((s) => s.id)]} onChange={(v) => setStatus(v === 'all statuses' ? null : v)} />
      <Dropdown label="genre" value={genre ?? 'genre'} options={['all genres', ...options.genres]} onChange={(v) => setGenre(v === 'all genres' ? null : v)} />
      <Dropdown label="platform" value={platform ?? 'platform'} options={['all platforms', ...options.platforms]} onChange={(v) => setPlatform(v === 'all platforms' ? null : v)} />
      {(status || genre || platform) && <button className={`t-note-underline-12 ${styles.clear}`} onClick={() => { setStatus(null); setGenre(null); setPlatform(null); }}>clear filters</button>}
    </div>
  );

  return (
    <>
      <Header />
      <main className={`page ${styles.page}`}>
        <div className={styles.head}>
          <h1 className="t-title-semi-bold-36">your journal</h1>
          <div className={styles.tabs} role="tablist">
            {['all', 'logs', 'albums', 'stats'].map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={`t-note-semi-bold-16 ${styles.tab} ${tab === t ? styles.on : ''}`} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
        </div>

        {(tab === 'all' || tab === 'logs') && (
          <>
            {filters}
            {months.length === 0 && <p className={`t-body-regular-18 ${styles.muted}`}>No entries match these filters.</p>}
            {months.map((m) => {
              const list = shown.filter((e) => monthKey(e.date) === m);
              return (
                <section key={m} className={styles.month}>
                  <h2 className="t-title-semi-bold-24">{monthName(m)} · {list.length} {list.length === 1 ? 'entry' : 'entries'}</h2>
                  <div className={styles.grid}>{list.map((e) => <EntryCard key={e.id} entry={e} game={getGame(e.gameId)} href={`/journal/${e.id}`} />)}</div>
                </section>
              );
            })}
          </>
        )}

        {(tab === 'all' || tab === 'albums') && (
          <section className={styles.month}>
            <h2 className="t-title-semi-bold-24">pinned albums</h2>
            <div className={styles.albums}>
              {[['favorites', 'elden-ring'], ['recent', 'control-resonant'], ['with friends', 'minecraft'], ['screenshots', 'red-dead-redemption-2']].map(([n, id]) => (
                <a key={n} href="#" className={styles.album} style={{ backgroundImage: `url(${getGame(id).cover})` }}><span className="t-title-semi-bold-24">{n}</span></a>
              ))}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'stats') && (
          <section className={styles.summary}>
            <div className={styles.sumHead}><h2 className="t-title-semi-bold-24">december 2026</h2><span className={`t-note-semi-bold-12 ${styles.muted}`}>this month</span></div>
            <div className={styles.stats}>
              {[[games, 'games played'], [hours, 'hours'], [cur.length, 'journal entries'], [`${done} / ${cur.length}`, 'finished / logged']].map(([v, l]) => (
                <div key={l}><span className="t-title-semi-bold-48">{v}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{l}</span></div>
              ))}
            </div>
            <p className="t-note-semi-bold-12">genre mix</p>
            <div className={styles.bar}>{Object.entries(mix).map(([g, n]) => <span key={g} style={{ flex: n, background: `var(--genre-${g})` }} title={g} />)}</div>
            <div className={styles.legend}>{Object.entries(mix).map(([g, n]) => (
              <span key={g} className="t-note-semi-bold-12"><i style={{ background: `var(--genre-${g})` }} />{g} {Math.round((n / mixTotal) * 100)}%</span>
            ))}</div>
          </section>
        )}
      </main>
      <LogButton onClick={() => setLogging(true)} />
      {logging && <LogEntryModal onClose={() => setLogging(false)} />}
    </>
  );
}
