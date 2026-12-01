'use client';
import { useApp } from './AppState';
import Icon from './Icon';
import styles from './Footer.module.css';

const LINKS = ['about', 'contact', 'roadmap', 'terms', 'privacy'];
const SOCIALS = ['patreon', 'bluesky', 'discord', 'threads'];

// nav/footer
export default function Footer() {
  const app = useApp();
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <nav className={styles.links}>{LINKS.map((l) => <a key={l} href="#" className="t-title-semi-bold-24">{l}</a>)}</nav>
          <div className={styles.socials}>{SOCIALS.map((s) => <a key={s} href="#" aria-label={s}><Icon name={s} size={48} /></a>)}</div>
        </div>
        <p className="t-note-bold-24" onClick={(e) => { if (e.detail === 3) app?.resetAll(); }}>© Backloggd LLC / v1.18.2 / Powered by IGDB</p>
      </div>
    </footer>
  );
}
