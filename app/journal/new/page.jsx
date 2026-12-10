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
import { entryScript } from '@/lib/entryScripts';
import { navigateWithTransition } from '@/lib/viewTransition';
import { useLoading } from '@/components/Motion';
import styles from '../journal.module.css';

const FALLBACK = { gameId: 'resident-evil-2', status: 'playing', rating: 5, platform: 'windows pc', hours: '2', playedOn: 'today', privacy: 'public' };

// Click-to-fill: fields don't take real keystrokes; clicking (or pressing a key) fills in the scripted text
// straight away (no typing animation). The body then becomes a normal editable field.
function useTyper(text, speed) {
  const [n, setN] = useState(0);
  const [state, setState] = useState('idle'); // idle | typing | done
  useEffect(() => {
    if (state !== 'typing') return;
    if (n >= text.length) { setState('done'); return; }
    const ch = text[n];
    const pause = ch === '\n' ? 260 : /[.,!?]/.test(ch) ? 180 : 0;
    const t = setTimeout(() => setN((x) => x + 1), speed * (0.6 + Math.random() * 0.8) + pause);
    return () => clearTimeout(t);
  }, [state, n, text, speed]);
  const go = () => { if (state !== 'done') { setN(text.length); setState('done'); } };
  return { shown: text.slice(0, n), state, go };
}
const typeKey = (go) => (e) => { if (e.key.length === 1 || e.key === 'Enter') { e.preventDefault(); go(); } };

// 2.1.0 Journal: everything from the quick log carries over; title + body + media are new
export default function Journal() {
  const router = useRouter();
  const { addEntry } = useApp();
  const loading = useLoading();
  const [draft, setDraft] = useState(null);
  const [media, setMedia] = useState([]);
  const [saved, setSaved] = useState('draft saved');
  const body = useRef(null);
  const coverRef = useRef(null);
  const [leaving, setLeaving] = useState(false); // save → the page clears and the cover lifts, ready to fly to the shelf

  useEffect(() => {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem('backloggd:draft')); } catch {}
    setDraft(d || FALLBACK);
  }, []);

  const game = draft ? getGame(draft.gameId) : null;
  const script = game ? entryScript(game, draft) : { title: '', body: '' };
  const titleT = useTyper(script.title, 45);
  const bodyT = useTyper(script.body, 16);
  const title = titleT.shown;

  // when the body finishes typing it becomes a normal editable field (toolbar works), caret at the end
  useEffect(() => {
    if (bodyT.state !== 'done' || !body.current) return;
    const el = body.current;
    el.focus();
    const r = document.createRange(); r.selectNodeContents(el); r.collapse(false);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
  }, [bodyT.state]);

  // "draft saved" feedback: a beat of "saving…" whenever something is filled in or added
  const filled = (titleT.state === 'done') + (bodyT.state === 'done');
  useEffect(() => {
    if (!draft) return;
    if (filled || media.length) setSaved('saving…');
    const t = setTimeout(() => setSaved('draft saved'), 500);
    return () => clearTimeout(t);
  }, [filled, media.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!draft) return null;
  const setPrivacy = (privacy) => setDraft((d) => ({ ...d, privacy }));

  const backToLog = () => {
    sessionStorage.setItem('backloggd:draft', JSON.stringify(draft));
    navigateWithTransition(router, '/?log=2', '[role=dialog][data-step="2"]');
  };
  const record = () => {
    const d = labelToDate(draft.playedOn);
    addEntry({ date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      gameId: draft.gameId, status: draft.status, rating: draft.rating, platform: draft.platform, hours: draft.hours,
      title: title || 'untitled entry', body: body.current?.innerText.trim() || '', media, privacy: draft.privacy });
    sessionStorage.removeItem('backloggd:draft');
  };
  const save = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // playing: the cover itself gets carried to the shelf (home picks up the flight from where the cover sits now)
    if (draft.status === 'playing' && coverRef.current && !reduce) {
      record();
      const r = coverRef.current.getBoundingClientRect();
      try { sessionStorage.setItem('backloggd:fly', JSON.stringify({ id: draft.gameId, src: coverRef.current.currentSrc || coverRef.current.src,
        rect: { x: r.left, y: Math.max(r.top, 96), w: r.width, h: r.height }, at: Date.now() })); } catch {}
      setLeaving(true);
      setTimeout(() => router.push(`/?saved=${draft.gameId}&status=${draft.status}&fly=1`), 420);
      return;
    }
    loading(async () => {
      record();
      router.push(`/?saved=${draft.gameId}&status=${draft.status}`);
      // keep the green panel down until home (and its shelf) is on screen underneath
      const t0 = performance.now();
      await new Promise((r) => { const check = () => (document.querySelector('[aria-label="your shelf"]') && location.pathname === '/') || performance.now() - t0 > 4000 ? r() : setTimeout(check, 30); check(); });
      await new Promise((r) => setTimeout(r, 120));
    });
  };
  const stars = Math.floor(draft.rating ?? 0), half = (draft.rating ?? 0) % 1 !== 0;

  return (
    <>
      <main className={`page ${styles.page} ${leaving ? styles.leaving : ''}`} data-editor>
        <div className={styles.top}>
          <Button variant="outline" size="lg" icon="collapse" onClick={backToLog}>back to quick log</Button>
          <p className={`t-note-semi-bold-16 ${styles.meta}`}>
            <span>log #{String(draft.logNumber || 13).padStart(2, '0')}</span><span>{shortDate(labelToDate(draft.playedOn))}</span><span className={styles.muted}>{saved}</span>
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
            <img ref={coverRef} src={game.cover} alt={game.title} className={styles.cover} />
            <div className={styles.genres}>{game.genres.map((g) => <Icon key={g} name={`genre-${g}`} size={48} label={g} />)}</div>
            <p className={styles.gameTitle}><span className="t-title-semi-bold-28">{game.title}</span><span className={`t-note-semi-bold-16 ${styles.muted}`}>{game.year ?? ''}</span></p>
            <dl className={styles.summary}>
              <div className={styles.summaryHead}><p className={`t-note-semi-bold-16 ${styles.muted}`}>carried over from quick log</p><button className={styles.editBtn} aria-label="edit in quick log" onClick={backToLog}><Icon name="edit" size={36} /></button></div>
              <div><dt className="t-title-semi-bold-20">status:</dt><dd className={`t-note-semi-bold-16 ${styles.status} ${styles[draft.status]}`}>{draft.status}</dd></div>
              <div><dt className="t-title-semi-bold-20">rating:</dt><dd className={styles.stars}>
                {draft.rating ? [0, 1, 2, 3, 4].map((i) => <Icon key={i} name={i < stars ? 'star-full' : i === stars && half ? 'star-half' : 'star-empty'} size={22} />) : <span className="t-note-semi-bold-20">–</span>}
              </dd></div>
              <div><dt className="t-title-semi-bold-20">platform:</dt><dd className="t-note-semi-bold-20">{draft.platform ?? '–'}</dd></div>
              <div><dt className="t-title-semi-bold-20">duration:</dt><dd className="t-note-semi-bold-20">{draft.hours ? `${draft.hours} ${String(draft.hours) === "1" ? "hour" : "hours"}` : '–'}</dd></div>
            </dl>
          </aside>

          <section className={styles.editor}>
            <div className={styles.writing}>
              <div className={`t-title-semi-bold-36 ${styles.title} ${titleT.state === 'typing' ? styles.typing : ''}`}
                role="textbox" tabIndex={0} aria-label="entry title" onClick={titleT.go} onKeyDown={typeKey(titleT.go)}>
                {titleT.state === 'idle'
                  ? <span className={styles.placeholder}>give this entry a title (optional)</span>
                  : <>{titleT.shown}{titleT.state === 'typing' && <span className={styles.caret} aria-hidden="true" />}</>}
              </div>
              <Toolbar editor={body} />
              <hr className={styles.divider} />
              <div ref={body} className={`t-body-regular-24 ${styles.text}`} tabIndex={0}
                contentEditable={bodyT.state === 'done'} suppressContentEditableWarning
                role="textbox" aria-multiline="true" aria-label="entry" data-empty={bodyT.state === 'idle'}
                onClick={bodyT.state === 'done' ? undefined : bodyT.go} onKeyDown={bodyT.state === 'done' ? undefined : typeKey(bodyT.go)}>
                {bodyT.state !== 'idle' && bodyT.shown.split('\n\n').map((para, i, all) => (
                  <p key={i}>{para}{bodyT.state === 'typing' && i === all.length - 1 && <span className={styles.caret} aria-hidden="true" />}</p>
                ))}
              </div>
            </div>
            <Dropzone files={media} onChange={setMedia} />
          </section>
        </div>
      </main>
    </>
  );
}
