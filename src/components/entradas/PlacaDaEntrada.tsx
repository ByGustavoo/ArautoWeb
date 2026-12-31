import { RectangleEllipsis } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import { formatarPlaca } from '@/utils/placas';
import styles from './PlacaDaEntrada.module.css';

export function PlacaDaEntrada({ children, grande = false }: { children: string; grande?: boolean }) {
  return (
    <span className={juntarClasses(styles.placa, grande && styles.grande)}>
      <RectangleEllipsis size={grande ? 22 : 17} strokeWidth={2} aria-hidden="true" />
      <span className="visually-hidden">Placa </span>
      {formatarPlaca(children)}
    </span>
  );
}
