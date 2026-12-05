'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import styles from './Dropdown.module.css';
import { sentence } from '@/lib/titleCase';

// input/dropdown + input/sm-dropdown. Hover outlines it; click opens a menu of input/dropdown-option rows.
export default function Dropdown({ label, value, options, onChange, placeholder = 'select', icon, up = false, scroll = false, align = 'left', size = 'md', renderMenu, format = sentence }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && (e.stopPropagation(), setOpen(false));
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc, true); };
  }, [open]);
  const pick = (v) => { onChange(v); setOpen(false); };

  return (
    <div className={styles.wrap} ref={ref}>
      <button type="button" className={`${styles.trigger} ${styles[size]} ${open ? styles.open : ''}`}
        aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        {icon && <Icon name={icon} size={24} />}
        <span className={`t-note-semi-bold-12 ${styles.value}`}>{format(String(value ?? placeholder))}</span>
        <Icon name="chevron" size={size === 'sm' ? 24 : 20} />
      </button>
      {open && (
        <div className={`${styles.menu} ${up ? styles.up : ''} ${scroll ? styles.scroll : ''} ${align === 'right' ? styles.right : ''}`} role="listbox">
          {renderMenu ? renderMenu(pick, value) : options.map((o) => {
            const v = typeof o === 'string' ? o : o.value;
            return (
              <button type="button" key={v} role="option" aria-selected={v === value}
                className={`t-note-semi-bold-12 ${styles.option} ${v === value ? styles.selected : ''}`} onClick={() => pick(v)}>
                {o.icon && <Icon name={o.icon} size={20} />}{format(String(v))}
              </button>
            );
          })}
          {scroll && <span className={styles.fade} aria-hidden="true"><Icon name="chevron" size={16} /></span>}
        </div>
      )}
    </div>
  );
}
