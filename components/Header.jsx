'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import styles from './Header.module.css';

// nav/header: logo · journal / library · search · notifications · profile
export default function Header() {
  const path = usePathname() || '/';
  const on = (p) => (path.startsWith(p) ? styles.on : '');
  // the logo goes back to whichever home you're on: the new-user home (/welcome) or the established one (/)
  const [home, setHome] = useState('/');
  useEffect(() => { try { setHome(sessionStorage.getItem('backloggd:home') || '/'); } catch {} }, [path]);
  return (
    <header className={`${styles.header} site-header-vt`}>
      <div className={`page ${styles.inner}`}>
        <Link href={home} className={styles.logo} aria-label="backloggd home">
          <img src="/logo.svg" alt="" width={180} height={79} className={styles.logoImg} />
        </Link>
        <div className={styles.right}>
          <nav className={styles.nav}>
            <Link href="/journal" className={`t-title-semi-bold-24 ${on('/journal')}`} aria-current={path.startsWith('/journal') ? 'page' : undefined}>journal</Link>
            <a href="#" className="t-title-semi-bold-24" onClick={(e) => e.preventDefault()}>library</a>
          </nav>
          <label className={styles.search}>
            <span className="visually-hidden">Search</span>
            <input className="t-body-regular-24" placeholder="Search" />
            <Icon name="search" size={36} />
          </label>
          <div className={styles.actions}>
            <button aria-label="notifications" className={styles.iconBtn}><Icon name="notification" size={36} /></button>
            <button aria-label="profile" className={styles.iconBtn}><Icon name="profile" size={36} /></button>
          </div>
        </div>
      </div>
    </header>
  );
}
