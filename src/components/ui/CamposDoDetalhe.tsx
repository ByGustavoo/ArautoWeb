import type { LucideIcon } from 'lucide-react';
import { variar } from '@/utils/variar';
import styles from './CamposDoDetalhe.module.css';
import { Osso } from './Esqueleto';

export interface CampoDoDetalhe {
  icone: LucideIcon;
  rotulo: string;
  valor: string;
  complemento?: string;
}

export function CamposDoDetalhe({ campos }: { campos: CampoDoDetalhe[] }) {
  return (
    <dl className={styles.campos}>
      {campos.map(({ icone: Icone, rotulo, valor, complemento }) => (
        <div key={rotulo}>
          <Icone size={19} strokeWidth={2} aria-hidden="true" />
          <dt>{rotulo}</dt>
          <dd>
            {valor}
            {complemento ? <small>{complemento}</small> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CamposCarregando({ quantos }: { quantos: number }) {
  return (
    <dl className={styles.campos}>
      {Array.from({ length: quantos }, (_, linha) => (
        <div key={linha}>
          <Osso largura={19} altura={19} />
          <dt>
            <Osso largura={variar(linha, 56, 92)} />
          </dt>
          <dd>
            <Osso largura={variar(linha + 2, 60, 116)} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
