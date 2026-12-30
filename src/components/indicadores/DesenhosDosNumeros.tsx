import type { TomDoSelo } from '@/regras/indicadores';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './DesenhosDosNumeros.module.css';

const DIAS_DESENHADOS = 14;

export function BarrasDosDias({ totais }: { totais: number[] }) {
  const visiveis = totais.slice(-DIAS_DESENHADOS);
  const maior = Math.max(1, ...visiveis);
  return (
    <span className={styles.dias}>
      {visiveis.map((total, posicao) => (
        <i key={posicao} style={{ height: `${(total / maior) * 100}%` }} />
      ))}
    </span>
  );
}

interface DuasBarrasProps {
  atual: number;
  referencia: number;
  tom: TomDoSelo;
}

export function DuasBarras({ atual, referencia, tom }: DuasBarrasProps) {
  const maior = Math.max(1, atual, referencia);
  return (
    <span className={styles.duas}>
      <i className={juntarClasses(styles.atual, styles[tom])} style={{ width: `${(atual / maior) * 100}%` }} />
      <i style={{ width: `${(referencia / maior) * 100}%` }} />
    </span>
  );
}

export function ParteDoTotal({ parte, total }: { parte: number; total: number }) {
  return (
    <span className={styles.parte}>
      {parte > 0 ? <i className={styles.destacada} style={{ flexGrow: parte }} /> : null}
      {total > parte ? <i style={{ flexGrow: total - parte }} /> : null}
    </span>
  );
}
