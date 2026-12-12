'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '../AppState';
import Icon from '../Icon';
import { getGame } from '@/lib/data';
import { STEPS, STARTERS, CHIPS } from './script';
import { LoadingTile } from '../Motion';
import { openGame } from '@/lib/viewTransition';
import styles from './AiPanel.module.css';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function AiPanel() {
  const { aiOpen, setAiOpen, chat, setChat, setStatus, resetAi } = useApp();
  const router = useRouter();
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  const [next, setNext] = useState([]);
  const [draft, setDraft] = useState('');
  const [wide, setWide] = useState(false);
  const [file, setFile] = useState(null);
  const fileInput = useRef(null);
  const scroller = useRef(null);
  const laterTimer = useRef(null);
  const tileSeen = useRef(null); // resolves once the loading tile has looped enough

  useEffect(() => { document.body.classList.toggle('ai-open', aiOpen); document.body.classList.toggle('ai-wide', aiOpen && wide); }, [aiOpen, wide]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }); }, [chat, busy, next]);

  const context = path.startsWith('/u/') ? "juno's journal" : (getGame(path.split('/').pop())?.title || 'home');

  // game pages open with the cover morphing out of the chat (the newest card/row for that game)
  const go = (url) => {
    if (!url.startsWith('/game/')) { router.push(url); return; }
    const id = url.split('/').pop();
    const imgs = scroller.current?.querySelectorAll(`[data-ai-game="${id}"] img`);
    openGame(router, url, imgs?.[imgs.length - 1]);
  };

  const run = async (key, typed) => {
    if (key === 'restart') { clearTimeout(laterTimer.current); resetAi(); setNext([]); router.push('/game/control-resonant'); return; }
    const s = STEPS[key]; if (!s || busy) return;
    clearTimeout(laterTimer.current);
    setNext([]);
    if (s.user || typed) setChat((c) => [...c, { from: 'user', v: typed || s.user }]);
    // dwell until the loading animation has played full loops on screen (2 for 'thinking' steps, 1 for quick replies)
    const seen = new Promise((r) => { tileSeen.current = r; });
    setBusy(s.thinking || true);
    await Promise.race([seen, wait(6000)]);
    tileSeen.current = null;
    if (s.action?.status) setStatus(...s.action.status);
    if (s.action?.log) { // open the quick log for that game, on home
      try { sessionStorage.setItem('backloggd:draft', JSON.stringify({ gameId: s.action.log })); } catch {}
      if (path === '/') window.dispatchEvent(new CustomEvent('backloggd:open-log', { detail: { gameId: s.action.log } }));
      else router.push('/?log=2');
    }
    if (s.action?.navigate && path !== s.action.navigate) go(s.action.navigate);
    if (s.action?.scrollTo) document.getElementById(s.action.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setBusy(false);
    // reveal ai blocks one after another
    for (const b of s.ai) { setChat((c) => [...c, { from: 'ai', ...b }]); await wait(b.t === 'divider' ? 150 : 250); }
    setNext(s.next || []);
    if (s.later) laterTimer.current = setTimeout(() => run(s.later.go), s.later.delay);
  };

  // typed messages are a real conversation (Claude, via /api/ai); the suggestion chips stay scripted.
  // If the conversation isn't available (no API key set), typing falls back to the next scripted step.
  const toMessages = (c) => {
    const msgs = [];
    for (const m of c) {
      const role = m.from === 'user' ? 'user' : 'assistant';
      const content = m.from === 'user' ? m.v : m.t === 'text' ? m.v : m.t === 'list' ? 'Suggested: ' + m.v.map((r) => getGame(r.id)?.title).join(', ') : m.t === 'bullets' ? m.v.map(([k, v]) => `${k}: ${v}`).join('; ') : m.t === 'game' ? `Opened ${getGame(m.v)?.title}` : null;
      if (!content) continue;
      if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].content += '\n' + content; else msgs.push({ role, content });
    }
    while (msgs.length && msgs[0].role !== 'user') msgs.shift();
    return msgs;
  };
  const converse = async (text) => {
    const history = [...chat, { from: 'user', v: text }];
    setChat(history); setNext([]); setBusy('thinking…');
    const seen = new Promise((r) => { tileSeen.current = r; });
    let res = null;
    try {
      const gameId = getGame(path.split('/').pop())?.id;
      const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: toMessages(history), context: { page: context, gameId } }) });
      res = r.ok ? await r.json() : { status: r.status };
    } catch { res = { status: 0 }; }
    await Promise.race([seen, wait(1200)]); tileSeen.current = null;
    setBusy(false);
    if (res?.text) {
      setChat((c) => [...c, { from: 'ai', t: 'text', v: res.text }]);
      if (res.games?.length) { await wait(250); setChat((c) => [...c, { from: 'ai', t: 'list', v: res.games }]); }
      return true;
    }
    setChat((c) => c.slice(0, -1)); // no conversation available: hand the message to the script instead
    return false;
  };
  const send = async (e) => {
    e.preventDefault(); if (!draft.trim() || busy) return;
    const text = draft; setDraft(''); setFile(null);
    if (await converse(text)) return;
    const go = next[0]?.go || (chat.length ? null : 'start');
    if (go) run(go, text); else setChat((c) => [...c, { from: 'user', v: text }, { from: 'ai', t: 'text', v: "I can't chat freely in this copy of the prototype yet. Try one of the suggestions." }]);
  };

  return (
    <aside className={`${styles.panel} ai-panel-vt ${aiOpen ? styles.open : ''} ${wide ? styles.wide : ''}`} aria-label="loggd ai" aria-hidden={!aiOpen}>
      <header className={styles.head}>
        <span className={styles.brand}><img src="/logo-mark.svg" alt="" width={40} height={37} /><span className="t-title-semi-bold-36">loggd ai</span></span>
        <div className={styles.headBtns}>
          {chat.length > 0 && <button className={`t-note-semi-bold-12 ${styles.newChat}`} onClick={() => { resetAi(); setNext([]); }}>new chat</button>}
          <button aria-label={wide ? 'shrink loggd ai' : 'expand loggd ai'} aria-pressed={wide} onClick={() => setWide((w) => !w)}><Icon name={wide ? 'collapse' : 'expand'} size={28} /></button>
          <button aria-label="close loggd ai" onClick={() => setAiOpen(false)}><Icon name="close" size={28} /></button>
        </div>
      </header>

      <div className={styles.scroll} ref={scroller}>
        {chat.length === 0 ? (
          <div className={styles.empty}>
            <section className={styles.block}>
            <h2 className="t-title-semi-bold-24">how can i help?</h2>
            <div className={styles.cards}>
              {STARTERS.map((s) => (
                <button key={s.title} className={styles.card} onClick={() => s.go && run(s.go)} disabled={!s.go}>
                  <span className={styles.cardIcon}><Icon name={s.icon} size={24} /></span>
                  <span><span className="t-title-semi-bold-16">{s.title}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{s.sub}</span></span>
                  <Icon name="arrow-right" size={20} />
                </button>
              ))}
            </div>
            </section>
            <section className={styles.block}>
              <h2 className="t-title-semi-bold-24">questions while you play? ask away!</h2>
              <div className={styles.chips}>{CHIPS.map((c) => <button key={c.label} className={`t-title-semi-bold-16 ${styles.chip}`} onClick={() => run(c.go)}>{c.label}</button>)}</div>
            </section>
          </div>
        ) : (
          <div className={styles.chat}>
            {chat.map((m, i) => <Message key={i} m={m} go={go} open={next.some((n) => n.go === 'open') ? () => run('open') : null} />)}
            {busy && (
              <div className={styles.thinking}><LoadingTile size={40} cycles={typeof busy === 'string' ? 2 : 1} onCycles={() => tileSeen.current?.()} />
                <span className={`t-note-semi-bold-12 ${styles.muted}`}>{typeof busy === 'string' ? busy : 'thinking…'}</span>
              </div>
            )}
            {next.length > 0 && (
              <div className={next.some((n) => n.primary) ? styles.next : styles.chips}>
                {/* follow-up questions are chip/ai-prompt; actions are green + outline buttons */}
                {!next.some((n) => n.primary) ? next.map((n) => (
                  <button key={n.label} className={`t-title-semi-bold-16 ${styles.chip}`} onClick={() => run(n.go)}>{n.label}</button>
                )) : next.map((n) => (
                  <button key={n.label} className={`t-title-semi-bold-16 ${n.primary ? styles.primary : styles.outline}`} onClick={() => run(n.go)}>
                    {!n.primary && n.label === 'quick summary' && <Icon name="expand" size={24} />}
                    <span>{n.label}</span>
                    {n.primary && <Icon name="arrow-right" size={24} />}
                  </button>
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
          <button type="submit" className={styles.send} aria-label="send"><Icon name="arrow-up" size={24} /></button>
        </div>
        <div className={styles.attachRow}>
          <button type="button" className={styles.attach} aria-label="attach a screenshot" onClick={() => fileInput.current?.click()}><Icon name="add" size={24} /></button>
          {file && <span className={`t-note-semi-bold-12 ${styles.file}`}>{file}<button type="button" aria-label="remove attachment" onClick={() => setFile(null)}><Icon name="close" size={16} /></button></span>}
          <input ref={fileInput} type="file" accept="image/*,video/*" hidden onChange={(e) => setFile(e.target.files?.[0]?.name || null)} />
        </div>
      </form>
    </aside>
  );
}

function Message({ m, go, open }) {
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
        <li key={r.id}><button className={styles.row} data-ai-game={r.id} onClick={() => go(`/game/${r.id}`)}>
          <img src={g.cover} alt="" />
          <span className={styles.rowInfo}>
            <span className="t-title-semi-bold-16">{i + 1}&nbsp; {g.title}</span>
            <span className={`t-note-semi-bold-12 ${styles.muted}`}>{g.studio} / {g.year}</span>
            <span className={`t-body-regular-14 ${styles.sub}`}>{r.why}</span>
          </span>
          {r.match != null && <span className={`t-note-semi-bold-12 ${styles.match}`}>{r.match}%</span>}
        </button></li>
      ); })}
    </ol>
  );
  if (m.t === 'game') { const g = getGame(m.v); return (
    <button className={styles.summary} data-ai-game={g.id} aria-label={`open ${g.title}`} onClick={() => (open ? open() : go(`/game/${g.id}`))}>
      <img src={g.cover} alt="" />
      <div>
        <p className="t-title-semi-bold-24">{g.title}</p>
        <p className={`t-note-semi-bold-16 ${styles.lav}`}>{'★'.repeat(Math.floor(Math.round(g.rating * 2) / 2))}{Math.round(g.rating * 2) % 2 ? '½' : ''}&nbsp; {g.rating} ({g.ratings})</p>
        <p className={`t-note-semi-bold-12 ${styles.sub}`}>{g.genres.join(' · ')} · ~{g.hours} hrs to beat</p>
      </div>
    </button>
  ); }
  return null;
}

export function Spark({ size = 40, color = 'var(--brand-lavender)' }) {
  return <span style={{ display: 'inline-flex', color }}><Icon name="ai" size={size} /></span>;
}
