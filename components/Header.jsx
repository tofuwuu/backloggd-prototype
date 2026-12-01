'use client';
import Link from 'next/link';
import Icon from './Icon';
import AskAi from './AskAi';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={`page ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label="backloggd home">
          <img src="/logo.svg" alt="" width={180} height={79} className={styles.logoImg} />
        </Link>
        <nav className={styles.nav}>
          <Link href="/journal" className="t-title-semi-bold-24">journal</Link>
          <a href="#" className="t-title-semi-bold-24">library</a>
        </nav>
        <label className={styles.search}>
          <span className="visually-hidden">Search</span>
          <input className="t-body-regular-18" placeholder="Search" />
          <Icon name="search" />
        </label>
        <div className={styles.actions}>
          <AskAi size="sm" />
          <button aria-label="notifications" className={styles.iconBtn}><Icon name="notification" size={36} /></button>
          <button aria-label="profile" className={styles.iconBtn}><Icon name="profile" size={36} /></button>
        </div>
      </div>
    </header>
  );
}
