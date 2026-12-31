import { Activity, ArrowDown, ArrowUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Osso } from '@/components/ui/Esqueleto';
import { NumeroEmContagem } from '@/components/ui/NumeroEmContagem';
import type { ResumoDosDias } from '@/regras/indicadores';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './ResumoDosDias.module.css';

const COMUM = { icone: Activity, rotulo: 'Em um dia comum' };
const MOVIMENTADO = { icone: ArrowUp, rotulo: 'Dia mais movimentado', tom: styles.movimentado };
const TRANQUILO = { icone: ArrowDown, rotulo: 'Dia mais tranquilo', tom: styles.tranquilo };

interface EtiquetaDosDiasProps extends ResumoDosDias {
  aoDestacar: (dia: string | null) => void;
}

export function EtiquetaDosDias({ media, maisCheio, maisCalmo, aoDestacar }: EtiquetaDosDiasProps) {
  return (
    <dl className={styles.dias}>
      <Marcante {...COMUM} total={media} />
      <Marcante {...MOVIMENTADO} {...maisCheio} aoDestacar={aoDestacar} />
      <Marcante {...TRANQUILO} {...maisCalmo} aoDestacar={aoDestacar} />
    </dl>
  );
}

export function EtiquetaCarregando() {
  return (
    <dl className={styles.dias}>
      <MarcanteCarregando {...COMUM} largura={92} />
      <MarcanteCarregando {...MOVIMENTADO} largura={190} />
      <MarcanteCarregando {...TRANQUILO} largura={190} />
    </dl>
  );
}

interface RotuloProps {
  icone: LucideIcon;
  rotulo: string;
  tom?: string;
}

interface MarcanteProps extends RotuloProps {
  total: number;
  dia?: string;
  quando?: string;
  aoDestacar?: (dia: string | null) => void;
}

function Rotulo({ icone: Icone, rotulo, tom }: RotuloProps) {
  return (
    <dt>
      <Icone data-salta className={juntarClasses(styles.icone, tom)} strokeWidth={2.25} aria-hidden="true" />
      {rotulo}
    </dt>
  );
}

function MarcanteCarregando({ largura, ...rotulo }: RotuloProps & { largura: number }) {
  return (
    <div data-revela>
      <Rotulo {...rotulo} />
      <dd>
        <Osso largura={largura} altura={14} />
      </dd>
    </div>
  );
}

function Marcante({ icone, rotulo, total, tom, dia, quando, aoDestacar }: MarcanteProps) {
  return (
    <div
      data-revela
      onPointerEnter={() => aoDestacar?.(dia ?? null)}
      onPointerLeave={() => aoDestacar?.(null)}
    >
      <Rotulo icone={icone} rotulo={rotulo} tom={tom} />
      <dd>
        <strong>
          <NumeroEmContagem valor={total} />
        </strong>{' '}
        {total === 1 ? 'entrada' : 'entradas'}
        {quando ? (
          <span key={quando} className={styles.quando}>
            {quando}
          </span>
        ) : null}
      </dd>
    </div>
  );
}
