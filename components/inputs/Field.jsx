import styles from './Field.module.css';

// input/label + its field
export default function Field({ label, optional, children, grow }) {
  return (
    <div className={styles.field} style={grow ? { flex: grow } : undefined}>
      <span className="t-note-semi-bold-12">
        {label}{optional && <span className={styles.optional}> (optional)</span>}
      </span>
      {children}
    </div>
  );
}
