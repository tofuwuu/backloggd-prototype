'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import Button from '@/components/Button';
import Toolbar from '@/components/Toolbar';
import Dropdown from '@/components/inputs/Dropdown';
import Dropzone from '@/components/inputs/Dropzone';
import { getGame } from '@/lib/data';
import { labelToDate, shortDate } from '@/lib/today';
import { useApp } from '@/components/AppState';
import styles from '../journal.module.css';

const FALLBACK = { gameId: 'resident-evil-2', status: 'playing', rating: 5, platform: 'windows pc', hours: '2', playedOn: 'today', privacy: 'public' };

// 2.1.0 Journal: everything from the quick log carries over; title + body + media are new
export default function Journal() {
  const router = useRouter();
  const { addEntry } = useApp();
  const [draft, setDraft] = useState(null);
  const [title, setTitle] = useState('');
  const [hasBody, setHasBody] = useState(false);
  const [media, setMedia] = useState([]);
  const [saved, setSaved] = useState('draft saved');
  const body = useRef(null);

  useEffect(() => {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem('backloggd:draft')); } catch {}
    setDraft(d || FALLBACK);
  }, []);

  // "draft saved" feedback while typing
  useEffect(() => {
    if (!draft) return;
    setSaved('saving…');
    const t = setTimeout(() => setSaved('draft saved'), 700);
    return () => clearTimeout(t);
  }, [title, hasBody, media.length]);

  if (!draft) return null;
  const game = getGame(draft.gameId);
  const setPrivacy = (privacy) => setDraft((d) => ({ ...d, privacy }));

  const backToLog = () => {
    sessionStorage.setItem('backloggd:draft', JSON.stringify(draft));
    router.push('/?log=2');
  };
  const save = () => {
    const d = labelToDate(draft.playedOn);
    addEntry({ date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      gameId: draft.gameId, status: draft.status, rating: draft.rating, platform: draft.platform, hours: draft.hours,
      title: title || 'untitled entry', body: body.current?.innerText.trim() || '', media, privacy: draft.privacy });
    sessionStorage.removeItem('backloggd:draft');
    router.push(`/?saved=${draft.gameId}&status=${draft.status}`);
  };
  const stars = Math.floor(draft.rating ?? 0), half = (draft.rating ?? 0) % 1 !== 0;

  return (
    <>
      <main className={`page ${styles.page}`}>
        <div className={styles.top}>
          <Button variant="outline" size="lg" icon="collapse" onClick={backToLog}>back to quick log</Button>
          <p className={`t-note-semi-bold-16 ${styles.meta}`}>
            <span>log #03</span><span>{shortDate(labelToDate(draft.playedOn))}</span><span className={styles.muted}>{saved}</span>
          </p>
          <div className={styles.actions}>
            <Dropdown label="privacy" size="sm" align="right" value={draft.privacy}
              icon={{ public: 'globe', friends: 'friends', private: 'lock' }[draft.privacy]}
              options={[{ value: 'public', icon: 'globe' }, { value: 'friends', icon: 'friends' }, { value: 'private', icon: 'lock' }]}
              onChange={setPrivacy} />
            <Button size="lg" iconRight="arrow-right" onClick={save}>save entry</Button>
          </div>
        </div>

        <div className={styles.body}>
          <aside className={styles.sidebar}>
            <img src={game.cover} alt={game.title} className={styles.cover} />
            <div className={styles.genres}>{game.genres.map((g) => <Icon key={g} name={`genre-${g}`} size={48} label={g} />)}</div>
            <p className={styles.gameTitle}><span className="t-title-semi-bold-28">{game.title}</span><span className={`t-note-semi-bold-16 ${styles.muted}`}>{game.year ?? ''}</span></p>
            <dl className={styles.summary}>
              <div className={styles.summaryHead}><p className={`t-note-semi-bold-12 ${styles.muted}`}>carried over from quick log</p><button className={styles.editBtn} aria-label="edit in quick log" onClick={backToLog}><Icon name="edit" size={36} /></button></div>
              <div><dt className="t-title-semi-bold-20">status:</dt><dd className={`t-note-semi-bold-16 ${styles.status} ${styles[draft.status]}`}>{draft.status}</dd></div>
              <div><dt className="t-title-semi-bold-20">rating:</dt><dd className={styles.stars}>
                {draft.rating ? [0, 1, 2, 3, 4].map((i) => <Icon key={i} name={i < stars ? 'star-full' : i === stars && half ? 'star-half' : 'star-empty'} size={22} />) : <span className="t-note-semi-bold-20">–</span>}
              </dd></div>
              <div><dt className="t-title-semi-bold-20">platform:</dt><dd className="t-note-semi-bold-20">{draft.platform ?? '–'}</dd></div>
              <div><dt className="t-title-semi-bold-20">duration:</dt><dd className="t-note-semi-bold-20">{draft.hours ? `${draft.hours} hours` : '–'}</dd></div>
            </dl>
          </aside>

          <section className={styles.editor}>
            <div className={styles.writing}>
              <input className={`t-title-semi-bold-36 ${styles.title}`} placeholder="give this entry a title (optional)"
                value={title} onChange={(e) => setTitle(e.target.value)} aria-label="entry title" />
              <Toolbar editor={body} />
              <hr className={styles.divider} />
              <div ref={body} className={`t-body-regular-24 ${styles.text}`} contentEditable suppressContentEditableWarning
                role="textbox" aria-multiline="true" aria-label="entry"
                data-empty={!hasBody} onInput={(e) => setHasBody(e.currentTarget.textContent.trim().length > 0)} />
            </div>
            <Dropzone files={media} onChange={setMedia} />
          </section>
        </div>
      </main>
    </>
  );
}
