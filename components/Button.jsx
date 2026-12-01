import Icon from './Icon';
import styles from './Button.module.css';

// button/hover (variant="fill") and button/outline (variant="outline"); size sm | lg
export default function Button({ children, variant = 'fill', size = 'sm', icon, iconRight, ...rest }) {
  const text = size === 'lg' ? 't-title-semi-bold-24' : 't-title-semi-bold-16';
  return (
    <button type="button" className={`${text} ${styles.btn} ${styles[variant]} ${styles[size]}`} {...rest}>
      {icon && <Icon name={icon} size={24} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} size={size === 'lg' ? 36 : 24} />}
    </button>
  );
}
