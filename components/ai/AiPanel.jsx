'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '../AppState';
import Icon from '../Icon';
import { getGame } from '@/lib/data';
import { STEPS, STARTERS, CHIPS } from './script';
import styles from './AiPanel.module.css';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function AiPanel() {
  const { aiOpen, setAiOpen, chat, setChat, setStatus, resetAi } = useApp();
  const router = useRouter();
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  const [next, setNext] = useState([]);
  const [draft, setDraft] = useState('');
  const scroller = useRef(null);
  const laterTimer = useRef(null);

  useEffect(() => { document.body.classList.toggle('ai-open', aiOpen); }, [aiOpen]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }); }, [chat, busy, next]);

  const context = path.startsWith('/u/') ? "juno's journal" : (getGame(path.split('/').pop())?.title || 'home');

  const run = async (key, typed) => {
    if (key === 'restart') { clearTimeout(laterTimer.current); resetAi(); setNext([]); router.push('/game/control-resonant'); return; }
    const s = STEPS[key]; if (!s || busy) return;
    clearTimeout(laterTimer.current);
    setNext([]);
    if (s.user || typed) setChat((c) => [...c, { from: 'user', v: typed || s.user }]);
    setBusy(s.thinking || true);
    await wait(s.thinking ? 1400 : 700);
    if (s.action?.status) setStatus(...s.action.status);
    if (s.action?.navigate && path !== s.action.navigate) router.push(s.action.navigate);
    if (s.action?.scrollTo) document.getElementById(s.action.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setBusy(false);
    // reveal ai blocks one after another
    for (const b of s.ai) { setChat((c) => [...c, { from: 'ai', ...b }]); await wait(b.t === 'divider' ? 150 : 250); }
    setNext(s.next || []);
    if (s.later) laterTimer.current = setTimeout(() => run(s.later.go), s.later.delay);
  };

  // typing anything goes to the next scripted step (the demo is scripted)
  const send = (e) => {
    e.preventDefault(); if (!draft.trim()) return;
    const go = next[0]?.go || (chat.length ? null : 'start');
    const text = draft; setDraft('');
    if (go) run(go, text); else setChat((c) => [...c, { from: 'user', v: text }, { from: 'ai', t: 'text', v: "in this prototype i can only follow the demo script. try one of the suggestions." }]);
  };

  return (
    <aside className={`${styles.panel} ${aiOpen ? styles.open : ''}`} aria-label="loggd ai" aria-hidden={!aiOpen}>
      <header className={styles.head}>
        <span className={styles.brand}><Spark /><span className="t-title-semi-bold-36">loggd ai</span></span>
        <div className={styles.headBtns}>
          {chat.length > 0 && <button className={`t-note-semi-bold-12 ${styles.newChat}`} onClick={() => { resetAi(); setNext([]); }}>new chat</button>}
          <button aria-label="close loggd ai" onClick={() => setAiOpen(false)}><Icon name="close" size={28} /></button>
        </div>
      </header>

      <div className={styles.scroll} ref={scroller}>
        {chat.length === 0 ? (
          <div className={styles.empty}>
            <h2 className="t-title-semi-bold-24">how can i help?</h2>
            <div className={styles.cards}>
              {STARTERS.map((s) => (
                <button key={s.title} className={styles.card} onClick={() => s.go && run(s.go)} disabled={!s.go}>
                  <span className={styles.cardIcon}><Icon name={s.icon === 'add' ? 'add' : 'search'} size={24} /></span>
                  <span><span className="t-title-semi-bold-16">{s.title}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{s.sub}</span></span>
                  <Icon name="arrow-right" size={24} />
                </button>
              ))}
            </div>
            <h2 className="t-title-semi-bold-24">questions while you play? ask away!</h2>
            <div className={styles.chips}>{CHIPS.map((c) => <span key={c} className={`t-title-semi-bold-16 ${styles.chip} ${styles.chipStatic}`}>{c}</span>)}</div>
          </div>
        ) : (
          <div className={styles.chat}>
            {chat.map((m, i) => <Message key={i} m={m} router={router} />)}
            {busy && (
              <div className={styles.thinking}><span /><span /><span />
                <span className={`t-note-semi-bold-12 ${styles.muted}`}>{typeof busy === 'string' ? busy : 'thinking…'}</span>
              </div>
            )}
            {next.length > 0 && (
              <div className={styles.next}>
                {next.map((n) => (
                  <button key={n.label} className={`t-title-semi-bold-16 ${n.primary ? styles.primary : styles.chip}`} onClick={() => run(n.go)}>{n.label}</button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <form className={styles.input} onSubmit={send}>
        <span className={`t-note-semi-bold-12 ${styles.context}`}>looking at: {context}</span>
        <div className={styles.inputRow}>
          <input className="t-body-regular-18" placeholder="ask loggd ai…" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="ask loggd ai" />
          <button type="submit" className={styles.send} aria-label="send"><Icon name="arrow-right" size={24} /></button>
        </div>
      </form>
    </aside>
  );
}

function Message({ m, router }) {
  if (m.from === 'user') return <p className={`t-title-semi-bold-16 ${styles.user}`}>{m.v}</p>;
  if (m.t === 'text') return <p className={`t-body-regular-18 ${styles.ai}`}>{m.v}</p>;
  if (m.t === 'source') return <p className={`t-note-semi-bold-12 ${styles.muted}`}>{m.v}</p>;
  if (m.t === 'divider') return <p className={`t-note-semi-bold-12 ${styles.divider}`}><span>{m.v}</span></p>;
  if (m.t === 'bullets') return (
    <ul className={`t-body-regular-18 ${styles.bullets}`}>{m.v.map(([k, v]) => <li key={k}><b>{k}:</b> {v}</li>)}</ul>
  );
  if (m.t === 'list') return (
    <ol className={styles.list}>
      {m.v.map((r, i) => { const g = getGame(r.id); return (
        <li key={r.id}><button className={styles.row} onClick={() => router.push(`/game/${r.id}`)}>
          <img src={g.cover} alt="" />
          <span className={styles.rowInfo}>
            <span className="t-title-semi-bold-16">{i + 1}&nbsp; {g.title}</span>
            <span className={`t-note-semi-bold-12 ${styles.muted}`}>{g.studio} / {g.year}</span>
            <span className={`t-body-regular-14 ${styles.sub}`}>{r.why}</span>
          </span>
          <span className={`t-note-semi-bold-12 ${styles.match}`}>{r.match}%</span>
        </button></li>
      ); })}
    </ol>
  );
  if (m.t === 'game') { const g = getGame(m.v); return (
    <div className={styles.summary}>
      <img src={g.cover} alt="" />
      <div>
        <p className="t-title-semi-bold-24">{g.title}</p>
        <p className={`t-note-semi-bold-16 ${styles.lav}`}>★ {g.rating} ({g.ratings})</p>
        <p className={`t-note-semi-bold-12 ${styles.sub}`}>{g.genres.join(' · ')} · ~{g.hours} hrs to beat</p>
      </div>
    </div>
  ); }
  return null;
}

export function Spark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2c.6 4.8 2.7 7.4 8 8-5.3.6-7.4 3.2-8 10-.6-6.8-2.7-9.4-8-10 5.3-.6 7.4-3.2 8-8z" fill="var(--brand-lavender)" />
    </svg>
  );
}
