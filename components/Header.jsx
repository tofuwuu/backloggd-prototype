'use client';
import Icon from './Icon';
import AskAi from './AskAi';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={`page ${styles.inner}`}>
        <a href="/" className={styles.logo} aria-label="backloggd home">
          <span className={styles.mark} aria-hidden="true">
            <i /><i /><i /><i /><i />
          </span>
          <span className={`t-title-semi-bold-24 ${styles.word}`}>back<br />loggd</span>
        </a>
        <nav className={styles.nav}>
          <a href="#" className="t-title-semi-bold-24">journal</a>
          <a href="#" className="t-title-semi-bold-24">library</a>
        </nav>
        <label className={styles.search}>
          <span className="visually-hidden">Search</span>
          <input className="t-body-regular-18" placeholder="Search" />
          <Icon name="search" />
        </label>
        <div className={styles.actions}>
          <AskAi size="sm" />
          <button aria-label="profile" className={styles.avatar}>k</button>
        </div>
      </div>
    </header>
  );
}
