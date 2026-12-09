'use client';
import { titleCase, sentence } from '@/lib/titleCase';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import styles from './ShareCard.module.css';

const TARGETS = ['discord', 'x', 'bluesky', 'threads'];

// card/share: the popover under the share icon on an entry. Pick a platform or copy the link.

export default function ShareCard({ entry, game, onShared }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);

  useEffect(() => { setOpen(false); }, [entry.id]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  const share = (t) => { setOpen(false); onShared?.(t); };

  return (
    <div className={styles.wrap} ref={wrap}>
      <button className={`${styles.trigger} ${open ? styles.on : ''}`} aria-label="share entry" aria-expanded={open}
        onClick={() => setOpen((o) => !o)}>
        <Icon name="share" size={28} />
      </button>
      {open && <SharePanel entry={entry} game={game} onShared={share} />}
    </div>
  );
}

// the share card itself; the entry kebab opens it one step in (with a back arrow to the menu)
export function SharePanel({ entry, game, onShared, onBack, className = '' }) {
  const [copied, setCopied] = useState(false);
  const url = `backloggd.com/kat/log/${entry.log}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(`https://${url}`); } catch { /* clipboard can be blocked; still show the confirmation */ }
    setCopied(true);
  };
  return (
    <div className={`${styles.card} ${className}`} role="dialog" aria-label="share entry">
      <p className={`t-title-semi-bold-16 ${styles.title}`}>{onBack && <button className={styles.back} aria-label="back to entry menu" onClick={onBack}><Icon name="arrow-left" size={20} /></button>}share entry</p>
      <div className={styles.preview}>
        <img src={game.cover} alt="" />
        <div>
          <p className={`t-title-semi-bold-16 ${styles.clip}`}>{entry.title}</p>
          <p className={`t-note-semi-bold-12 ${styles.muted} ${styles.clip}`}>{titleCase(game.title)} · log #{entry.log}</p>
        </div>
      </div>
      <div className={styles.targets}>
        {TARGETS.map((t) => (
          <button key={t} className={styles.target} onClick={() => onShared?.(t)}>
            <span className={styles.box}><Icon name={t} size={24} /></span>
            <span className="t-note-semi-bold-12">{t}</span>
          </button>
        ))}
      </div>
      <div className={styles.link}>
        <span className={styles.url}><span className={`t-note-semi-bold-12 ${styles.clip}`}>{url}</span></span>
        <button className={`t-title-semi-bold-16 ${styles.copy} ${copied ? styles.copied : ''}`} onClick={copy}>
          <Icon name="link" size={24} /><span>{copied ? 'copied!' : 'copy'}</span>
        </button>
      </div>
    </div>
  );
}
