'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { SharePanel } from './ShareCard';
import styles from './EntryMenu.module.css';

const PRIV = [['public', 'globe'], ['friends', 'friends'], ['private', 'lock']];

// menu/entry: privacy, edit and share live behind one kebab on an entry.
// view: 'menu' (the list) → 'share' (the share card, one step in, with a back arrow)
export default function EntryMenu({ entry, game, privacy, onPrivacy, onEdit, onShared }) {
  const [view, setView] = useState(null);
  const wrap = useRef(null);
  const close = () => setView(null);

  useEffect(() => { setView(null); }, [entry.id]);
  useEffect(() => {
    if (!view) return;
    const away = (e) => { if (!wrap.current?.contains(e.target)) close(); };
    const esc = (e) => { if (e.key === 'Escape') { if (view === 'share') setView('menu'); else close(); } };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [view]);

  return (
    <div className={styles.wrap} ref={wrap}>
      <button className={`${styles.kebab} ${view ? styles.on : ''}`} aria-label="entry options" aria-haspopup="menu" aria-expanded={!!view}
        onClick={() => setView((v) => (v ? null : 'menu'))}>
        <Icon name="kebab" size={32} />
      </button>
      {view === 'menu' && (
        <div className={styles.menu} role="menu" aria-label="entry options">
          <button role="menuitem" className={`t-title-semi-bold-16 ${styles.item}`} onClick={() => { close(); onEdit?.(); }}>
            <Icon name="edit" size={24} />edit entry
          </button>
          <button role="menuitem" className={`t-title-semi-bold-16 ${styles.item}`} onClick={() => setView('share')}>
            <Icon name="share" size={24} />share entry<Icon name="arrow-right" size={20} className={styles.chev} />
          </button>
          <hr className={styles.rule} />
          <p className={`t-note-semi-bold-12 ${styles.label}`}>who can see this</p>
          {PRIV.map(([v, icon]) => (
            <button key={v} role="menuitemradio" aria-checked={privacy === v} className={`t-note-semi-bold-16 ${styles.item} ${privacy === v ? styles.picked : ''}`}
              onClick={() => onPrivacy?.(v)}>
              <Icon name={icon} size={24} />{v}{privacy === v && <Icon name="check" size={20} className={styles.chev} />}
            </button>
          ))}
        </div>
      )}
      {view === 'share' && <SharePanel entry={entry} game={game} className={styles.share} onBack={() => setView('menu')} onShared={(t) => { close(); onShared?.(t); }} />}
    </div>
  );
}
