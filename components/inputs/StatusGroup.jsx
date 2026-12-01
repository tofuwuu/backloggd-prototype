'use client';
import styles from './StatusGroup.module.css';

// input/status-group: single select. Selected = full colour; others dimmed; hovering a dimmed one lights it up.
export default function StatusGroup({ options, value, onChange }) {
  return (
    <div className={styles.group} role="radiogroup" aria-label="status">
      {options.map((s) => (
        <button
          key={s}
          role="radio"
          aria-checked={value === s}
          className={`t-note-semi-bold-16 ${styles.chip} ${styles[s]} ${value === s ? styles.on : ''}`}
          onClick={() => onChange(s)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
