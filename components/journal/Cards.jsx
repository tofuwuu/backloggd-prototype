import { sentence } from '@/lib/titleCase';
import Link from 'next/link';
import { Stars } from '../home/Sections';
import Icon from '../Icon';
import styles from './Cards.module.css';

const art = (e, g) => e.media?.[0] || g.hero || g.cover;
const mmddyy = (d) => `${d.slice(5, 7)}.${d.slice(8)}.${d.slice(2, 4)}`;

// card/sm-entry: the month grid on the journal
export function SmEntry({ entry, game, href }) {
  return (
    <Link href={href} className={styles.sm}>
      <span className={styles.smCover}>
        <img src={game.cover} alt="" />
        <span className={`t-title-semi-bold-36 ${styles.day}`}>{Number(entry.date.slice(8))}</span>
        <span className={`t-note-semi-bold-16 ${styles.log}`}>Log #{entry.log}</span>
      </span>
      <span className={styles.smText}>
        <span className={styles.smTop}>
          <span className={`t-note-semi-bold-16 ${styles.status} ${styles[entry.status]}`}>{entry.status}</span>
          <span className={styles.kebab} aria-hidden="true"><Icon name="kebab" size={24} /></span>
        </span>
        <span className={styles.smBody}>
          <span className={`t-title-semi-bold-24 ${styles.clamp2}`}>{entry.title}</span>
          <span className={`${styles.body18} ${styles.clamp3}`}>{entry.body}</span>
        </span>
      </span>
    </Link>
  );
}

// card/entry: "best moments"
export function BigEntry({ entry, game, href }) {
  return (
    <Link href={href} className={styles.big}>
      <span className={styles.bigArt}>
        <img src={art(entry, game)} alt="" />
        <span className={styles.bigTop}>
          <span className={styles.bigMeta}>
            <span className={`t-title-semi-bold-24 ${styles.box}`}>{mmddyy(entry.date)}</span>
            <span className={`t-note-semi-bold-16 ${styles.box} ${styles.boxSm}`}>Log #{entry.log}</span>
          </span>
          <span className={styles.bigStars}><Stars rating={entry.rating} /></span>
        </span>
      </span>
      <span className={styles.bigText}>
        <span className={`t-note-semi-bold-16 ${styles.status} ${styles[entry.status]}`}>{entry.status}</span>
        <span className={styles.bigBody}>
          <span className={`t-title-semi-bold-36 ${styles.clamp2}`}>{entry.title}</span>
          <span className={`${styles.body18} ${styles.clamp3}`}>{entry.body}</span>
        </span>
      </span>
    </Link>
  );
}

// album tiles: wide (pinned / rediscover) and square (your albums)
export function WideTile({ img, label, corner, href = '#' }) {
  return (
    <a href={href} onClick={href === '#' ? (e) => e.preventDefault() : undefined} className={styles.wide}>
      <img src={img} alt="" />
      {corner && <span className={`t-note-semi-bold-16 ${styles.corner}`}>{sentence(corner)}</span>}
      <span className={`t-title-semi-bold-24 ${styles.wideLabel}`}>{label}</span>
    </a>
  );
}

export function SquareTile({ img, label }) {
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className={styles.square}>
      <img src={img} alt="" />
      <span className={`t-note-semi-bold-16 ${styles.squareLabel}`}>{sentence(label)}</span>
    </a>
  );
}

export function NewAlbum({ onClick }) {
  return <button className={`t-note-semi-bold-16 ${styles.newAlbum}`} onClick={onClick}>+ New album</button>;
}
