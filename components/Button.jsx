import Icon from './Icon';
import styles from './Button.module.css';

// button/hover (variant="fill") and button/outline (variant="outline"), sm size
export default function Button({ children, variant = 'fill', icon, iconRight, ...rest }) {
  return (
    <button type="button" className={`t-title-semi-bold-16 ${styles.btn} ${styles[variant]}`} {...rest}>
      {icon && <Icon name={icon} size={24} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} size={24} />}
    </button>
  );
}
