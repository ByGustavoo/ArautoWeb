import { STATUS_DA_CONSULTA } from '@/constants/statusConsulta';
import type { StatusConsulta } from '@/types/dto/consulta';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './SeloDeStatus.module.css';

export function SeloDeStatus({ status }: { status: StatusConsulta }) {
  const { rotulo, icone: Icone } = STATUS_DA_CONSULTA[status];

  return (
    <span className={juntarClasses(styles.selo, styles[status])}>
      <Icone size={14} strokeWidth={2} aria-hidden="true" />
      {rotulo}
    </span>
  );
}
