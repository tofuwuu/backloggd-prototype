import Icon from './Icon';
import styles from './GameCard.module.css';

// card/default-game: cover + genre icons; hover = lavender inner glow (from Figma)
export default function GameCard({ game, size = 260, onClick, showGenres = true }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={styles.card} style={{ width: size, height: size }} onClick={onClick} aria-label={onClick ? game.title : undefined}>
      <img src={game.cover} alt={onClick ? '' : game.title} className={styles.cover} />
      {showGenres && (
        <span className={styles.genres}>
          {game.genres.slice(0, 3).map((g) => <Icon key={g} name={`genre-${g}`} size={24} label={g} />)}
        </span>
      )}
    </Tag>
  );
}
