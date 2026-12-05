'use client';
import Link from 'next/link';
import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import Button from '@/components/Button';
import EntryCard from '@/components/EntryCard';
import ShareCard from '@/components/ShareCard';
import Dropdown from '@/components/inputs/Dropdown';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import { useApp } from '@/components/AppState';
import { getGame } from '@/lib/data';
import { titleCase, sentence } from '@/lib/titleCase';
import styles from './entry.module.css';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const PRIV = { public: 'globe', friends: 'friends', private: 'lock' };
const fmt = (d) => `${d.slice(5, 7)}/${d.slice(8)}/${d.slice(0, 4)}`;

// 2.2.0 Entry Detail: browse every entry (grouped by month, back to log #1) on the left, read the selected one on the right. ← / → also move between entries.
export default function EntryDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { entries } = useApp();
  const [toast, setToast] = useState(null);
  const [privMap, setPrivMap] = useState({});
  const [logging, setLogging] = useState(false);
  const scrollRef = useRef(null);
  const i = entries.findIndex((e) => e.id === id);
  const e = entries[i];

  useEffect(() => {
    const key = (ev) => {
      if (ev.target.closest('input, textarea, [contenteditable], [role=dialog], [role=listbox]') || document.querySelector('[aria-modal=true]')) return;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') entries[i + 1] && router.push(`/journal/${entries[i + 1].id}`);
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') entries[i - 1] && router.push(`/journal/${entries[i - 1].id}`);
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [i, entries, router]);

  // keep the selected card in view (just under its sticky month label) when the entry changes
  useEffect(() => {
    const box = scrollRef.current, card = box?.querySelector('[aria-current=page]');
    if (!box || !card) return;
    const head = box.querySelector('h2')?.offsetHeight ?? 0;
    const top = card.offsetTop - head - 12, bottom = card.offsetTop + card.offsetHeight - box.clientHeight + 12;
    if (box.scrollTop > top) box.scrollTop = top; else if (box.scrollTop < bottom) box.scrollTop = bottom;
  }, [id]);

  if (!e) return <><Header /><main className="page"><p>Entry not found.</p></main></>;
  const g = getGame(e.gameId);
  const privacy = privMap[e.id] ?? e.privacy ?? 'public';
  const setPrivacy = (v) => setPrivMap((m) => ({ ...m, [e.id]: v }));
  const months = [];
  entries.forEach((x) => { const m = x.date.slice(0, 7); const last = months[months.length - 1]; if (last?.m === m) last.items.push(x); else months.push({ m, items: [x] }); });
  const full = Math.floor(e.rating ?? 0), half = (e.rating ?? 0) % 1 !== 0;
  const edit = () => {
    sessionStorage.setItem('backloggd:draft', JSON.stringify({ gameId: e.gameId, status: e.status, rating: e.rating, platform: e.platform, hours: e.hours, playedOn: 'today', privacy: e.privacy }));
    router.push('/journal/new');
  };

  return (
    <>
      <Header />
      <main className={`page ${styles.page}`}>
        <Button variant="outline" icon="arrow-left" onClick={() => router.push('/journal')}>back</Button>
        <div className={styles.cols}>
          <aside className={styles.list}>
            <div className={styles.scroll} ref={scrollRef}>
              {months.map(({ m, items }) => (
                <section key={m} className={styles.month}>
                  <h2 className={`t-title-semi-bold-24 ${styles.monthHead}`}>{MONTHS[Number(m.slice(5)) - 1]} {m.slice(0, 4)}</h2>
                  {items.map((x) => <EntryCard key={x.id} entry={x} game={getGame(x.gameId)} href={`/journal/${x.id}`} selected={x.id === e.id} dim={x.id !== e.id} />)}
                </section>
              ))}
            </div>
          </aside>

          <section className={styles.detail} key={e.id}>
            <div className={styles.meta}>
              <p className="t-note-semi-bold-16"><span>Log #{e.log}</span><span>{fmt(e.date)}</span>{e.time && <span>{e.time}</span>}</p>
              <div className={styles.metaRight}>
                <div className={styles.privacy}><Dropdown size="sm" label="who can see this" icon={PRIV[privacy] || 'globe'} value={privacy} align="right"
                  options={['public', 'friends', 'private']} onChange={setPrivacy} /></div>
                <button className={styles.icon} aria-label="edit entry" onClick={edit}><Icon name="edit" size={36} /></button>
                <ShareCard entry={e} game={g} onShared={(t) => { setToast(`shared to ${t} · ${e.title}`); setTimeout(() => setToast(null), 2600); }} />
              </div>
            </div>
            <div className={styles.row}>
              <div className={styles.game}>
                <Link href={`/game/${g.id}`}><img src={g.cover} alt={g.title} /></Link>
                <div className={styles.genres}>{g.genres.map((x) => <Icon key={x} name={`genre-${x}`} size={48} label={x} />)}</div>
                <p className={styles.gameTitle}><span className="t-title-semi-bold-28">{g.title}</span><span className={`t-note-semi-bold-16 ${styles.muted}`}>{g.year ?? ''}</span></p>
                <dl className={styles.card}>
                  <div><dt className="t-title-semi-bold-20">status:</dt><dd className={`t-note-semi-bold-16 ${styles.status} ${styles[e.status]}`}>{e.status}</dd></div>
                  <div><dt className="t-title-semi-bold-20">rating:</dt><dd className={styles.stars}>{e.rating ? [0, 1, 2, 3, 4].map((k) => <Icon key={k} size={22} name={k < full ? 'star-full' : k === full && half ? 'star-half' : 'star-empty'} />) : '–'}</dd></div>
                  <div><dt className="t-title-semi-bold-20">platform:</dt><dd className="t-note-semi-bold-20">{e.platform ? titleCase(e.platform) : '–'}</dd></div>
                  <div><dt className="t-title-semi-bold-20">duration:</dt><dd className="t-note-semi-bold-20">{e.hours ? `${e.hours} ${String(e.hours) === "1" ? "hour" : "hours"}` : '–'}</dd></div>
                </dl>
              </div>
              <article className={styles.entry}>
                <div>
                  <h1 className="t-title-semi-bold-36">{e.title}</h1>
                  <hr />
                  <p className="t-body-regular-24">{e.body || <span className={styles.muted}>No notes for this session.</span>}</p>
                </div>
                {e.media?.length > 0 && (
                  <div>
                    <p className="t-note-semi-bold-16">Media</p>
                    <div className={styles.media}>{e.media.map((m) => <img key={m} src={m} alt="" />)}</div>
                  </div>
                )}
              </article>
            </div>
          </section>
        </div>
      </main>
      <LogButton open={logging} onClick={() => setLogging((x) => !x)} />
      {logging && <LogEntryModal onClose={() => setLogging(false)} />}
      {toast && <p role="status" className={`t-note-semi-bold-16 ${styles.toast}`}>{sentence(toast)}</p>}
    </>
  );
}

