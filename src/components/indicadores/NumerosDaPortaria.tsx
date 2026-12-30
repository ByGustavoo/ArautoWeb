import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronRight, Clock, Equal } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NumeroDoDashboard, SeloDoNumero } from '@/regras/indicadores';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './NumerosDaPortaria.module.css';

const ICONES = { sobe: ArrowUpRight, desce: ArrowDownRight, igual: Equal, relogio: Clock };

export interface NumeroDaPortaria extends NumeroDoDashboard {
  destino: string;
  desenho: ReactNode;
}

export function NumerosDaPortaria({ numeros }: { numeros: NumeroDaPortaria[] }) {
  return (
    <ul className={styles.numeros}>
      {numeros.map(({ rotulo, valor, detalhe, selo, destino, desenho }) => (
        <li key={rotulo}>
          <Link className={styles.numero} to={destino}>
            <span className={styles.rotulo}>
              {rotulo}
              <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className={styles.linha}>
              <strong className={styles.valor}>{valor}</strong>
              {selo ? <Selo {...selo} /> : null}
              <span className={styles.desenho} aria-hidden="true">
                {desenho}
              </span>
            </span>
            <span className={styles.detalhe}>{detalhe}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Selo({ tom, icone, texto, leitura }: SeloDoNumero) {
  const Icone = ICONES[icone];
  return (
    <span className={juntarClasses(styles.selo, styles[tom])}>
      <Icone size={14} strokeWidth={2.25} aria-hidden="true" />
      <span>{texto}</span>
      {leitura ? <span className="visually-hidden">{leitura}</span> : null}
    </span>
  );
}
