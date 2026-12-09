'use client';
import { titleCase, platformName } from '@/lib/titleCase';
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import { games, recentlyLogged, options } from '@/lib/data';
import { useRouter } from 'next/navigation';
import StatusGroup from './inputs/StatusGroup';
import Rating from './inputs/Rating';
import Dropdown from './inputs/Dropdown';
import DateMenu from './inputs/DateMenu';
import Field from './inputs/Field';
import Upload from './inputs/Upload';
import Button from './Button';
import { useLoadingMark, MARK_MS } from './Motion';
import { navigateWithTransition } from '@/lib/viewTransition';
import { useApp } from './AppState';
import styles from './LogEntryModal.module.css';

export default function LogEntryModal({ onClose, onLogged, draft }) {
  const [step, setStep] = useState(draft ? 2 : 1);
  const [game, setGame] = useState(draft ? games.find((g) => g.id === draft.gameId) : null);
  const [query, setQuery] = useState('');
  const dialog = useRef(null);
  const router = useRouter();
  const { entries } = useApp();
  // real numbers from your journal: the next log number, and hours already logged for this game
  const nextLog = Math.max(0, ...entries.map((e) => e.log || 0)) + 1;
  const hoursSoFar = game ? entries.filter((e) => e.gameId === game.id).reduce((t, e) => t + (Number(e.hours) || 0), 0) : 0;
  const [log, setLog] = useState({ status: 'playing', rating: null, platform: null, playedOn: 'today', hours: '1', quickNote: '', privacy: 'public', ...(draft || {}), media: [] });
  const set = (k) => (v) => setLog((l) => ({ ...l, [k]: v }));
  // after "log game": the green comes down over the sheet (top to bottom), the mark eases in once it has
  // landed and turns twice, then the mark fades and the green sheet eases down and away
  const [saving, setSaving] = useState(false);   // false | 'in' | 'out'
  const [landed, setLanded] = useState(false);
  const submit = () => setSaving('in');
  const done = useRef(false);
  const finish = () => {
    if (done.current) return; done.current = true;
    setSaving('out');
    setTimeout(() => { onLogged?.(game, log); onClose(); }, 520);
  };
  const savingMark = useLoadingMark(saving && landed);
  useEffect(() => { if (!savingMark) return; const t = setTimeout(finish, MARK_MS + 120); return () => clearTimeout(t); }, [savingMark]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!saving) return; const t = setTimeout(finish, 4500); return () => clearTimeout(t); }, [saving]); // eslint-disable-line react-hooks/exhaustive-deps
  const writeMore = () => {
    sessionStorage.setItem('backloggd:draft', JSON.stringify({ gameId: game.id, ...log, media: [], logNumber: nextLog }));
    // the sheet grows into the editor; cover and title glide to the sidebar
    navigateWithTransition(router, '/journal/new', '[data-editor]');
  };
  useEffect(() => { router.prefetch('/journal/new'); }, [router]);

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
      <div className={`${styles.modal} ${saving === 'out' ? styles.leaving : ''}`} data-step={step} role="dialog" aria-modal="true" aria-labelledby="log-title" ref={dialog}>
        <header className={styles.header}>
          {step === 2 && (
            <button className={styles.iconBtn} onClick={() => setStep(1)} aria-label="back to step 1">
              <Icon name="arrow-left" size={36} />
            </button>
          )}
          <div className={styles.titles}>
            <span className="t-note-semi-bold-12">step {step} of 2</span>
            <h2 id="log-title" className="t-title-semi-bold-24">{step === 1 ? 'log entry' : `log #${String(nextLog).padStart(2, '0')}`}</h2>
          </div>
          <button className={styles.iconBtn} onClick={onClose} aria-label="close">
            <Icon name="close" size={36} />
          </button>
        </header>

        {saving && (
          <div className={`${styles.saving} ${saving === 'out' ? styles.savingOut : ''}`} role="status" aria-label="logging"
            onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLanded(true); }}>
            {savingMark && <img src={savingMark} alt="" />}
          </div>
        )}
        {step === 1 && (
          <div className={`${styles.body} ${styles.list}`}>
            <label className={styles.search}>
              <span className="visually-hidden">search all games</span>
              <input
                className="t-body-regular-18"
                placeholder="search all games…"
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
          <>
            <div className={`${styles.body} ${styles.form}`}>
              <div className={styles.picked}>
                <img src={game.cover} alt="" />
                <div>
                  <p className={styles.titleRow}><span className="t-title-semi-bold-24">{game.title}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{game.year ?? ''}</span></p>
                  <p className="t-note-semi-bold-12">{hoursSoFar ? `${hoursSoFar} ${hoursSoFar === 1 ? 'hr' : 'hrs'} logged so far` : 'first log for this game'}</p>
                </div>
              </div>

              <Field label="status">
                <StatusGroup options={options.logStatuses} value={log.status} onChange={set('status')} />
              </Field>

              <div className={styles.details}>
                <Field label="rating" optional width={120}><Rating value={log.rating} onChange={set('rating')} /></Field>
                <Field label="platform" width={122}>
                  <Dropdown label="platform" format={platformName} value={log.platform} options={options.platforms} onChange={set('platform')} />
                </Field>
                <Field label="played on" width={108}>
                  <Dropdown label="played on" align="right" value={log.playedOn} onChange={set('playedOn')}
                    renderMenu={(pick, value) => <DateMenu value={value} pick={pick} />} />
                </Field>
                <Field label="hours" width={62}>
                  <Dropdown label="hours" align="right" value={log.hours} placeholder="–" options={options.hours} onChange={set('hours')} scroll />
                </Field>
              </div>

              <Field label="quick note" optional>
                <input className={`t-body-regular-14 ${styles.note}`} placeholder="write about today’s session…"
                  value={log.quickNote} onChange={(e) => set('quickNote')(e.target.value)} />
              </Field>

              <Field label="upload media" optional>
                <Upload files={log.media} onChange={set('media')} />
              </Field>
            </div>

            <footer className={styles.footer}>
              <Button variant="outline" icon="expand" onClick={writeMore}>write more</Button>
              <div className={styles.footerRight}>
                <Dropdown label="privacy" size="sm" up value={log.privacy}
                  icon={{ public: 'globe', friends: 'friends', private: 'lock' }[log.privacy]}
                  options={[{ value: 'public', icon: 'globe' }, { value: 'friends', icon: 'friends' }, { value: 'private', icon: 'lock' }]}
                  onChange={set('privacy')} />
                <Button iconRight="arrow-right" onClick={submit} disabled={!log.status}>log game</Button>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
