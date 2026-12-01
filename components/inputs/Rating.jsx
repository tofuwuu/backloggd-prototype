'use client';
import { useState } from 'react';
import Icon from '../Icon';
import styles from './Rating.module.css';

// input/rating: hover previews half/whole stars, click sets; clicking the current value clears it.
export default function Rating({ value, onChange, size = 24, mono = false }) {
  const [preview, setPreview] = useState(null);
  const shown = preview ?? value ?? 0;
  const at = (e, i) => {
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? i + 0.5 : i + 1;
  };
  return (
    <div className={`${styles.stars} ${mono ? styles.mono : ''}`} onMouseLeave={() => setPreview(null)} role="slider"
      aria-label="rating" aria-valuemin={0} aria-valuemax={5} aria-valuenow={value ?? 0} tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') onChange(Math.min(5, (value ?? 0) + 0.5));
        if (e.key === 'ArrowLeft') onChange(Math.max(0, (value ?? 0) - 0.5));
      }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const kind = shown >= i + 1 ? 'full' : shown >= i + 0.5 ? 'half' : 'empty';
        return (
          <span key={i} className={styles.star}
            onMouseMove={(e) => setPreview(at(e, i))}
            onClick={(e) => { const v = at(e, i); onChange(v === value ? null : v); }}>
            <Icon name={mono ? { full: 'star-solid', half: 'star-halfsolid', empty: 'star-line' }[kind] : `star-${kind}`} size={size} />
          </span>
        );
      })}
    </div>
  );
}
