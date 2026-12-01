'use client';
import { useRef } from 'react';
import Icon from '../Icon';
import styles from './Upload.module.css';

// input/upload: dashed tile → hover tint → pick a real image → preview with ×
export default function Upload({ files, onChange, max = 4 }) {
  const input = useRef(null);
  const add = (e) => {
    const next = [...e.target.files].slice(0, max - files.length).map((f) => URL.createObjectURL(f));
    onChange([...files, ...next]);
    e.target.value = '';
  };
  return (
    <div className={styles.row}>
      {files.map((src, i) => (
        <div key={src} className={styles.filled}>
          <img src={src} alt={`upload ${i + 1}`} />
          <button type="button" className={styles.remove} aria-label="remove" onClick={() => onChange(files.filter((f) => f !== src))}>
            <Icon name="close" size={12} />
          </button>
        </div>
      ))}
      {files.length < max && (
        <button type="button" className={styles.empty} onClick={() => input.current.click()} aria-label="upload media">
          <Icon name="add" size={24} />
        </button>
      )}
      <input ref={input} type="file" accept="image/*,video/*" multiple hidden onChange={add} />
    </div>
  );
}
