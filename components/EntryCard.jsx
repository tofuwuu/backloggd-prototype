import Link from 'next/link';
import styles from './EntryCard.module.css';
import { titleCase } from '@/lib/titleCase';

// card/cal-log 478×137: day + log #, cover with status, game, entry title, excerpt. Hover = lavender outline + glow.
export default function EntryCard({ entry, game, href, selected, dim }) {
  const day = Number(entry.date.slice(8));
  return (
    <Link href={href} className={`${styles.card} ${selected ? styles.selected : ''} ${dim ? styles.dim : ''}`} aria-current={selected ? 'page' : undefined}>
      <span className={styles.day}><span className="t-title-semi-bold-36">{day}</span><span className="t-note-semi-bold-12">Log #{entry.log}</span></span>
      <span className={styles.cover}><img src={game.cover} alt="" /><span className={`t-note-semi-bold-16 ${styles.status} ${styles[entry.status]}`}>{entry.status}</span></span>
      <span className={styles.text}>
        <span className={`t-note-semi-bold-12 ${styles.game}`}>{titleCase(game.title)}{game.year ? ` (${game.year})` : ''}</span>
        <span className={`t-title-semi-bold-16 ${styles.title}`}>{entry.title}</span>
        <span className={`t-body-regular-14 ${styles.excerpt}`}>{entry.body}</span>
      </span>
    </Link>
  );
}
