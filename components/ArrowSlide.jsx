import Icon from './Icon';
import styles from './ArrowSlide.module.css';

// button/hover's arrow (figma, smart animate 300ms): on hover the arrow slides out to the right
// while a second one slides in from the left. Lives in a clipped box the size of the icon.
export default function ArrowSlide({ size = 24 }) {
  return (
    <span className={styles.arrow} style={{ width: size, height: size, '--shift': `${Math.round(size * 0.917)}px` }} aria-hidden="true">
      <Icon name="arrow-right" size={size} /><Icon name="arrow-right" size={size} />
    </span>
  );
}
