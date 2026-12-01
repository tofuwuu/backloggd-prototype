'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import styles from './Toolbar.module.css';

// button/toolbar: hover = lavender outline, active (format on) = outline + lavender tint
const TOOLS = [
  { id: 'bold', label: 'B', cls: 't-toolbar-bold-24', cmd: 'bold' },
  { id: 'italic', label: 'i', cls: 't-toolbar-italic-24', cmd: 'italic' },
  { id: 'spoiler', label: 'spoiler', cls: 't-title-semi-bold-24', wide: true },
  { id: 'quote', label: '“', cls: 't-title-semi-bold-36', block: 'blockquote' },
  { id: 'mention', label: '@', cls: 't-title-semi-bold-24' },
  { id: 'link', icon: 'link' },
  { id: 'strike', label: 'S', cls: 't-toolbar-strikethrough-24', cmd: 'strikeThrough' },
  { id: 'sup', label: 'x²', cls: 't-title-semi-bold-24', cmd: 'superscript' },
  { id: 'size', icon: 'text-size', block: 'h3' },
  { id: 'list', icon: 'list', cmd: 'insertUnorderedList' },
];

export default function Toolbar({ editor }) {
  const [active, setActive] = useState({});
  const refresh = () => {
    const a = {};
    for (const t of TOOLS) {
      if (t.cmd) { try { a[t.id] = document.queryCommandState(t.cmd); } catch {} }
      if (t.block) a[t.id] = (document.queryCommandValue('formatBlock') || '').toLowerCase() === t.block;
    }
    const sel = window.getSelection();
    a.spoiler = !!sel?.anchorNode?.parentElement?.closest('.spoiler');
    setActive(a);
  };
  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  }, []);

  const run = (t) => {
    editor.current?.focus();
    if (t.cmd) document.execCommand(t.cmd);
    else if (t.block) document.execCommand('formatBlock', false, active[t.id] ? 'p' : t.block);
    else if (t.id === 'spoiler') {
      const sel = window.getSelection();
      if (sel.rangeCount && !sel.isCollapsed) {
        const span = document.createElement('span'); span.className = 'spoiler';
        try { sel.getRangeAt(0).surroundContents(span); } catch {}
      }
    } else if (t.id === 'mention') document.execCommand('insertText', false, '@');
    else if (t.id === 'link') { const url = prompt('Link to…'); if (url) document.execCommand('createLink', false, url); }
    refresh();
  };

  return (
    <div className={styles.bar} role="toolbar" aria-label="formatting">
      {TOOLS.map((t) => (
        <button key={t.id} type="button" aria-label={t.id} aria-pressed={!!active[t.id]}
          className={`${styles.tool} ${t.wide ? styles.wide : ''} ${active[t.id] ? styles.on : ''} ${t.cls || ''}`}
          onMouseDown={(e) => e.preventDefault()} onClick={() => run(t)}>
          {t.icon ? <Icon name={t.icon} /> : t.label}
        </button>
      ))}
    </div>
  );
}

