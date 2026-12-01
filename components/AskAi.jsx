'use client';
import { useApp } from './AppState';
import { Spark } from './ai/AiPanel';
import styles from './AskAi.module.css';

// button/special: the "ask ai" pill. Opens the panel (and the conversation if one is given).
export default function AskAi({ size = 'lg', label = 'ask ai' }) {
  const { setAiOpen } = useApp();
  return (
    <button className={`${size === 'lg' ? 't-title-semi-bold-24' : 't-title-semi-bold-16'} ${styles.btn} ${styles[size]}`} onClick={() => setAiOpen(true)}>
      {label}<Spark size={size === 'lg' ? 28 : 20} color="currentColor" />
    </button>
  );
}
