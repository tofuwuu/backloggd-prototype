import Link from 'next/link';
import Icon from './Icon';
import styles from './GameCard.module.css';

// card/default-game: cover + genre icons; hover = lavender inner glow (from Figma)
export default function GameCard({ game, size = 260, onClick, href, showGenres = true }) {
  const Tag = href ? Link : onClick ? 'button' : 'div';
  const linked = href || onClick;
  return (
    <Tag className={styles.card} style={size ? { width: size, height: size } : undefined} onClick={onClick} href={href} aria-label={linked ? game.title : undefined}>
      <img src={game.cover} alt={linked ? '' : game.title} className={styles.cover} />
      {showGenres && (
        <span className={styles.genres}>
          {game.genres.slice(0, 3).map((g) => <Icon key={g} name={`genre-${g}`} size={24} label={g} />)}
        </span>
      )}
    </Tag>
  );
}
