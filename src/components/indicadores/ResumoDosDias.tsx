import type { DiaMarcante, ResumoDosDias } from '@/regras/indicadores';
import styles from './ResumoDosDias.module.css';

export function EtiquetaDosDias({ media, maisCheio, maisCalmo }: ResumoDosDias) {
  return (
    <>
      <p className={styles.media}>
        Média de <strong>{media}</strong> por dia
      </p>
      <dl className={styles.marcantes}>
        <Marcante rotulo="Dia mais cheio" {...maisCheio} />
        <Marcante rotulo="Dia mais calmo" {...maisCalmo} />
      </dl>
    </>
  );
}

function Marcante({ rotulo, total, quando }: DiaMarcante & { rotulo: string }) {
  return (
    <div>
      <dt>{rotulo}</dt>
      <dd>
        <strong>{total}</strong>
        {quando}
      </dd>
    </div>
  );
}
