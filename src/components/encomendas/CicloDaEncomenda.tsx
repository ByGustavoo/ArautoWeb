import type { ReactNode } from 'react';
import { PackageCheck, PackagePlus } from 'lucide-react';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverPermanencia } from '@/regras/encomendas';
import type { EncomendaResponseDTO } from '@/types/dto/portaria';
import { escreverMomento } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { Osso } from '@/components/ui/Esqueleto';
import styles from './CicloDaEncomenda.module.css';

interface CicloDaEncomendaProps {
  encomenda: Pick<EncomendaResponseDTO, 'volumes' | 'chegada' | 'recebidaPor'>;
  dias: number;
  children: ReactNode;
}

export function CicloDaEncomenda({ encomenda, dias, children }: CicloDaEncomendaProps) {
  const { volumes, chegada, recebidaPor } = encomenda;

  return (
    <ol className={styles.ciclo}>
      <li className={styles.etapa}>
        <span className={styles.icone}>
          <PackagePlus size={18} strokeWidth={2} aria-hidden="true" />
        </span>
        <div>
          <p className={styles.titulo}>
            {volumes === 1 ? 'Chegou' : 'Chegaram'} {escreverMomento(chegada, AGORA_FICTICIO)}
          </p>
          <p className={styles.detalhe}>{recebidaPor} recebeu</p>
        </div>
      </li>
      <li className={juntarClasses(styles.etapa, styles.espera)}>
        <p className={styles.detalhe}>{descreverPermanencia(dias)}</p>
      </li>
      <li className={juntarClasses(styles.etapa, styles.atual)}>
        <span className={styles.icone}>
          <PackageCheck size={18} strokeWidth={2} aria-hidden="true" />
        </span>
        <div>{children}</div>
      </li>
    </ol>
  );
}

export function CicloCarregando({ children }: { children: ReactNode }) {
  return (
    <ol className={styles.ciclo}>
      <li className={styles.etapa}>
        <Osso className={styles.icone} altura="var(--tamanho-do-icone)" />
        <div>
          <p className={styles.titulo}>
            <Osso largura={196} />
          </p>
          <p className={styles.detalhe}>
            <Osso largura={138} />
          </p>
        </div>
      </li>
      <li className={juntarClasses(styles.etapa, styles.espera)}>
        <p className={styles.detalhe}>
          <Osso largura={112} />
        </p>
      </li>
      <li className={juntarClasses(styles.etapa, styles.atual)}>
        <Osso className={styles.icone} altura="var(--tamanho-do-icone)" />
        <div>{children}</div>
      </li>
    </ol>
  );
}
