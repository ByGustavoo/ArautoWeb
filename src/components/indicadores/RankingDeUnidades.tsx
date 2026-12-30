import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Cartao } from '@/components/ui/Cartao';
import type { TotalDaUnidadeResponseDTO } from '@/types/dto/dashboard';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarNumero } from '@/utils/formatarNumero';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './RankingDeUnidades.module.css';

interface RankingDeUnidadesProps {
  titulo: string;
  medida: string;
  unidades: TotalDaUnidadeResponseDTO[];
  comTitular?: boolean;
  vazio: { titulo: string; texto: string };
}

export function RankingDeUnidades({ titulo, medida, unidades, comTitular = false, vazio }: RankingDeUnidadesProps) {
  const maior = unidades[0]?.total ?? 1;

  return (
    <Cartao titulo={titulo} complemento={medida}>
      {unidades.length > 0 ? (
        <ol className={juntarClasses(styles.lista, comTitular && styles.comTitular)}>
          {unidades.map(({ unidade, total, titular }) => (
            <li key={chaveDaUnidade(unidade)}>
              <span className={styles.unidade}>{formatarUnidade(unidade)}</span>
              <span className={styles.medida}>
                {comTitular ? <span className={styles.titular}>{titular ?? 'Sem morador'}</span> : null}
                <i aria-hidden="true" style={{ width: `${(total / maior) * 100}%` }} />
              </span>
              <strong>{formatarNumero(total)}</strong>
            </li>
          ))}
        </ol>
      ) : (
        <AvisoDaLista {...vazio} />
      )}
    </Cartao>
  );
}
