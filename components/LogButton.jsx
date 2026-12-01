import Icon from './Icon';
import styles from './LogButton.module.css';

// button/log: the floating "+" that opens (and closes) log entry. It stays on screen while the modal is open.
export default function LogButton({ onClick, open = false }) {
  return (
    <button className={styles.button} onClick={onClick} aria-label={open ? 'close log entry' : 'log a game'} aria-expanded={open}>
      <Icon name="add" size={36} />
    </button>
  );
}
