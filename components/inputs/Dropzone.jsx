'use client';
import { useRef, useState } from 'react';
import Icon from '../Icon';
import styles from './Dropzone.module.css';

// input/dropzone: dashed → hover tint → click or drop files → previews with ×
export default function Dropzone({ files, onChange }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const add = (list) => onChange([...files, ...[...list].filter((f) => f.type.startsWith('image')).map((f) => URL.createObjectURL(f))]);
  return (
    <div className={styles.row}>
      {files.map((src) => (
        <div key={src} className={styles.filled}>
          <img src={src} alt="" />
          <button type="button" className={styles.remove} aria-label="remove" onClick={() => onChange(files.filter((f) => f !== src))}><Icon name="close" size={16} /></button>
        </div>
      ))}
      <button type="button" className={`t-title-semi-bold-24 ${styles.zone} ${over ? styles.over : ''}`}
        onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
        <Icon name="add" size={24} /> upload
      </button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
    </div>
  );
}
