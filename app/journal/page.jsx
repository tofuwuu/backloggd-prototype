'use client';
import { titleCase, sentence, platformName } from '@/lib/titleCase';
import { useMemo, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import Dropdown from '@/components/inputs/Dropdown';
import { SmEntry, BigEntry, WideTile, SquareTile, NewAlbum } from '@/components/journal/Cards';
import YourStats from '@/components/journal/Stats';
import Icon from '@/components/Icon';
import { useApp } from '@/components/AppState';
import { getGame, options } from '@/lib/data';
import styles from './list.module.css';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const monthKey = (d) => d.slice(0, 7);
const monthName = (k) => `${MONTHS[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`;
const short = (k) => `${MONTHS[Number(k.slice(5)) - 1].slice(0, 3)} ${k.slice(0, 4)}`;

const PINNED = [['favorites', '/game/cr-hero.jpg'], ['recent', '/home/gem-celeste.jpg'], ['videos', '/home/clip-elden-ring.jpg'], ['screenshots', '/heroes/devil-may-cry-5-nero.jpg']];
const ALBUMS = [['recent', '/home/feat-hollow-knight.jpg'], ['videos', '/home/clip-hades.jpg'], ['screenshots', '/home/review-zelda-oot.jpg'], ['with friends', '/home/it-takes-two.jpg'], ['cozy nights', '/home/stardew-valley.jpg']];
const REDISCOVER = [['hollow-knight', '/home/act-hollow-knight.jpg', 'last played 1 yr ago'], ['minecraft', '/covers/minecraft.jpg', 'last played 8 mo ago'], ['super-smash-bros-ultimate', '/covers/super-smash-bros-ultimate.jpg', 'last played 2 yrs ago'], ['red-dead-redemption-2', '/home/red-dead-redemption-2.jpg', 'last played 1 yr ago']];
const RATINGS = ['any rating', '5 stars', '4+ stars', '3+ stars'];

// 2.0.0 Journal, laid out from the Figma frame
export default function JournalList() {
  const { entries } = useApp();
  const [tab, setTab] = useState('all');
  const [genre, setGenre] = useState(null);
  const [status, setStatus] = useState(null);
  const [rating, setRating] = useState(null);
  const [platform, setPlatform] = useState(null);
  const [notes, setNotes] = useState(false);
  const [shots, setShots] = useState(false);
  const [logging, setLogging] = useState(false);

  const minRating = { '5 stars': 5, '4+ stars': 4, '3+ stars': 3 }[rating] || 0;
  const shown = useMemo(() => entries.filter((e) => {
    const g = getGame(e.gameId);
    return (!status || e.status === status) && (!genre || g.genres.includes(genre)) && (!platform || e.platform === platform)
      && (e.rating ?? 0) >= minRating && (!notes || e.body?.trim()) && (!shots || e.media?.length);
  }), [entries, status, genre, platform, minRating, notes, shots]);
  const months = [...new Set(shown.map((e) => monthKey(e.date)))].sort().reverse();
  const allMonths = [...new Set(entries.map((e) => monthKey(e.date)))].sort().reverse();
  const filtered = genre || status || rating || platform || notes || shots;

  // period summary: the newest month
  const cur = entries.filter((e) => monthKey(e.date) === allMonths[0]);
  const hours = cur.reduce((a, e) => a + (Number(e.hours) || 0), 0);
  const played = new Set(cur.map((e) => e.gameId)).size;
  const started = cur.filter((e) => e.status === 'playing').length;
  const finished = cur.filter((e) => e.status === 'completed').length;
  const mix = {}; cur.forEach((e) => getGame(e.gameId).genres.forEach((g) => (mix[g] = (mix[g] || 0) + 1)));
  const mixTotal = Object.values(mix).reduce((a, b) => a + b, 0);
  const best = [...entries].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.date.localeCompare(a.date)).slice(0, 4);

  const jump = (label) => document.getElementById(`m-${allMonths.find((m) => short(m) === label)}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const show = (t) => tab === 'all' || tab === t;

  return (
    <>
      <Header />
      <main className={`page ${styles.page}`}>
        <div className={styles.top}>
          <div className={styles.head}>
            <h1 className="t-title-semi-bold-24">your journal</h1>
            <div className={styles.toggle} role="tablist">
              {['all', 'logs', 'album', 'stats'].map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={`t-note-semi-bold-16 ${tab === t ? styles.segOn : ''}`} onClick={() => setTab(t)}>{sentence(t)}</button>
              ))}
            </div>
          </div>
          {show('logs') && (
            <div className={styles.filterRow}>
              <div className={styles.chips}>
                <div style={{ width: 97 }}><Dropdown label="genre" value={genre ?? 'genre'} options={['all genres', ...options.genres]} onChange={(v) => setGenre(v === 'all genres' ? null : v)} /></div>
                <div style={{ width: 105 }}><Dropdown label="status" format={(v) => (v === 'status' || v === 'all statuses' ? sentence(v) : v)} value={status ?? 'status'} options={['all statuses', ...options.statuses.map((s) => s.id)]} onChange={(v) => setStatus(v === 'all statuses' ? null : v)} /></div>
                <div style={{ width: 105 }}><Dropdown label="rating" value={rating ?? 'rating'} options={RATINGS} onChange={(v) => setRating(v === 'any rating' ? null : v)} /></div>
                <div style={{ width: 120 }}><Dropdown label="platform" format={platformName} value={platform ?? 'platform'} options={['all platforms', ...options.platforms]} onChange={(v) => setPlatform(v === 'all platforms' ? null : v)} /></div>
                <button className={`t-note-semi-bold-12 ${styles.chip} ${notes ? styles.chipOn : ''}`} aria-pressed={notes} onClick={() => setNotes((x) => !x)}>has notes</button>
                <button className={`t-note-semi-bold-12 ${styles.chip} ${shots ? styles.chipOn : ''}`} aria-pressed={shots} onClick={() => setShots((x) => !x)}>has screenshots</button>
                {filtered && <button className={`t-note-underline-12 ${styles.clear}`} onClick={() => { setGenre(null); setStatus(null); setRating(null); setPlatform(null); setNotes(false); setShots(false); }}>clear</button>}
              </div>
              <div style={{ width: 186 }}><Dropdown label="jump to month" value={`jump to: ${short(allMonths[0])}`} options={allMonths.map(short)} onChange={jump} align="right" /></div>
            </div>
          )}
          {show('logs') && (
            <div className={styles.months}>
              {months.length === 0 && <p className={`t-body-regular-18 ${styles.muted}`}>No entries match these filters.</p>}
              {months.map((m) => {
                const list = shown.filter((e) => monthKey(e.date) === m);
                return (
                  <section key={m} id={`m-${m}`} className={styles.month}>
                    <div className={styles.rowHead}>
                      <h2 className="t-title-semi-bold-24">{monthName(m)} · {list.length} {list.length === 1 ? 'entry' : 'entries'}</h2>
                      <a href="#" onClick={(e) => e.preventDefault()} className="t-title-semi-bold-underline-24">see all</a>
                    </div>
                    <div className={styles.grid3}>{list.slice(0, 6).map((e) => <SmEntry key={e.id} entry={e} game={getGame(e.gameId)} href={`/journal/${e.id}`} />)}</div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {show('album') && (
          <div className={styles.sections}>
            <section className={styles.row}>
              <div className={styles.rowHead}><h2 className="t-title-semi-bold-24">pinned albums</h2></div>
              <div className={styles.grid4}>{PINNED.map(([l, img]) => <WideTile key={l} label={l} img={img} />)}</div>
            </section>
            <section className={styles.row}>
              <div className={styles.rowHead}><h2 className="t-title-semi-bold-24">your albums</h2><a href="#" onClick={(e) => e.preventDefault()} className="t-title-semi-bold-underline-24">see all</a></div>
              <div className={styles.grid6}><NewAlbum />{ALBUMS.map(([l, img]) => <SquareTile key={l} label={l} img={img} />)}</div>
            </section>
            <section className={styles.row}>
              <div className={styles.rowHead}><h2 className="t-title-semi-bold-24">best moments</h2><a href="#" onClick={(e) => e.preventDefault()} className="t-title-semi-bold-underline-24">see all</a></div>
              <div className={styles.grid4b}>{best.map((e) => <BigEntry key={e.id} entry={e} game={getGame(e.gameId)} href={`/journal/${e.id}`} />)}</div>
            </section>
            <section className={styles.row}>
              <div className={styles.rowHead}><h2 className="t-title-semi-bold-24">rediscover</h2></div>
              <div className={styles.grid4}>{REDISCOVER.map(([id, img, when]) => <WideTile key={id} label={getGame(id).title} img={img} corner={when} href={`/game/${id}`} />)}</div>
            </section>
          </div>
        )}

        {show('stats') && (
          <div className={styles.statsBlock}>
            <section className={styles.summary}>
              <div className={styles.sumHead}>
                <h2 className="t-title-semi-bold-24">{monthName(allMonths[0])}</h2>
                <button className={`t-note-semi-bold-12 ${styles.period}`}>this month <Icon name="chevron" size={16} /></button>
              </div>
              <div className={styles.stats}>
                {[[played, 'games played'], [hours, 'hours'], [cur.length, 'entries written'], [`${started} / ${finished}`, 'started / finished']].map(([v, l]) => (
                  <div key={l}><span className="t-title-semi-bold-36">{v}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{sentence(l)}</span></div>
                ))}
              </div>
              <div className={styles.mix}>
                <p className={`t-note-semi-bold-12 ${styles.muted}`}>genre mix</p>
                <div className={styles.bar}>{Object.entries(mix).map(([g, n]) => <span key={g} style={{ flex: n, background: `var(--genre-${g})` }} title={g} />)}</div>
                <div className={styles.legend}>{Object.entries(mix).map(([g, n]) => (
                  <span key={g} className="t-note-semi-bold-12"><Icon name={`genre-${g}`} size={16} />{sentence(g)} {Math.round((n / mixTotal) * 100)}%</span>
                ))}</div>
              </div>
            </section>
            <YourStats />
          </div>
        )}
      </main>
      <Footer />
      <LogButton open={logging} onClick={() => setLogging((x) => !x)} />
      {logging && <LogEntryModal onClose={() => setLogging(false)} />}
    </>
  );
}
