import Icon from './Icon';
import styles from './LogButton.module.css';

// button/log: the floating "+" that opens log entry
export default function LogButton({ onClick }) {
  return (
    <button className={styles.button} onClick={onClick} aria-label="log a game">
      <Icon name="add" size={36} />
    </button>
  );
}
