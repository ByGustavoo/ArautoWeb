import { CircleAlert } from 'lucide-react';
import styles from './Campo.module.css';

export function ErroDoCampo({ id, children }: { id: string; children: string }) {
  return (
    <p className={styles.erro} id={id}>
      <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
      {children}
    </p>
  );
}
