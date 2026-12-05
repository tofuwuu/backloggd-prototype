'use client';
import { titleCase, sentence } from '@/lib/titleCase';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import styles from './ShareCard.module.css';

const TARGETS = ['discord', 'x', 'bluesky', 'threads'];

// card/share: the popover under the share icon on an entry. Pick a platform or copy the link.
export default function ShareCard({ entry, game, onShared }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrap = useRef(null);
  const url = `backloggd.com/kat/log/${entry.log}`;

  useEffect(() => { setOpen(false); setCopied(false); }, [entry.id]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(`https://${url}`); } catch { /* clipboard can be blocked; still show the confirmation */ }
    setCopied(true);
  };
  const share = (t) => { setOpen(false); onShared?.(t); };

  return (
    <div className={styles.wrap} ref={wrap}>
      <button className={`${styles.trigger} ${open ? styles.on : ''}`} aria-label="share entry" aria-expanded={open}
        onClick={() => { setOpen((o) => !o); setCopied(false); }}>
        <Icon name="share" size={28} />
      </button>
      {open && (
        <div className={styles.card} role="dialog" aria-label="share entry">
          <p className="t-title-semi-bold-16">share entry</p>
          <div className={styles.preview}>
            <img src={game.cover} alt="" />
            <div>
              <p className={`t-title-semi-bold-16 ${styles.clip}`}>{entry.title}</p>
              <p className={`t-note-semi-bold-12 ${styles.muted} ${styles.clip}`}>{titleCase(game.title)} · Log #{entry.log}</p>
            </div>
          </div>
          <div className={styles.targets}>
            {TARGETS.map((t) => (
              <button key={t} className={styles.target} onClick={() => share(t)}>
                <span className={styles.box}><Icon name={t} size={24} /></span>
                <span className="t-note-semi-bold-12">{t === 'x' ? 'X' : sentence(t)}</span>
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
      )}
    </div>
  );
}
