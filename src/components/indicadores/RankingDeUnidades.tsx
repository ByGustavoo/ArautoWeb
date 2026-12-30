import type { CSSProperties } from 'react';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Cartao } from '@/components/ui/Cartao';
import { Osso } from '@/components/ui/Esqueleto';
import { NumeroEmContagem } from '@/components/ui/NumeroEmContagem';
import { useTrocaAnimada } from '@/hooks/useTrocaAnimada';
import type { TotalDaUnidadeResponseDTO } from '@/types/dto/dashboard';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import styles from './RankingDeUnidades.module.css';

const SAIDA_DA_LISTA_MS = 340;
const ATRASO_DA_CONTAGEM_MS = 60;
const ATRASO_ENTRE_LINHAS_MS = 70;

interface RankingDeUnidadesProps {
  titulo: string;
  medida: string;
  unidades: TotalDaUnidadeResponseDTO[];
  comTitular?: boolean;
  vazio: { titulo: string; texto: string };
}

export function RankingDeUnidades({ titulo, medida, unidades, comTitular = false, vazio }: RankingDeUnidadesProps) {
  const { visivel, chaveVisivel, saindo } = useTrocaAnimada(
    unidades,
    unidades.map(({ unidade, total }) => `${chaveDaUnidade(unidade)}:${total}`).join(),
    SAIDA_DA_LISTA_MS,
  );
  const maior = visivel[0]?.total ?? 1;

  return (
    <Cartao titulo={titulo} complemento={medida}>
      {visivel.length > 0 ? (
        <ol
          key={chaveVisivel}
          className={juntarClasses(styles.lista, comTitular && styles.comTitular, saindo && styles.saindo)}
        >
          {visivel.map(({ unidade, total, titular }, ordem) => (
            <li key={chaveDaUnidade(unidade)} style={{ '--ordem': ordem } as CSSProperties}>
              <span className={styles.unidade}>{formatarUnidade(unidade)}</span>
              <span className={styles.medida}>
                {comTitular ? <span className={styles.titular}>{titular ?? 'Sem morador'}</span> : null}
                <i aria-hidden="true" style={{ '--falta': `${(1 - total / maior) * 100}%` } as CSSProperties} />
              </span>
              <strong>
                <NumeroEmContagem valor={total} atraso={ATRASO_DA_CONTAGEM_MS + ordem * ATRASO_ENTRE_LINHAS_MS} />
              </strong>
            </li>
          ))}
        </ol>
      ) : (
        <AvisoDaLista {...vazio} />
      )}
    </Cartao>
  );
}

interface RankingCarregandoProps {
  titulo: string;
  medida?: string;
  linhas: number;
  comTitular?: boolean;
}

export function RankingCarregando({ titulo, medida, linhas, comTitular = false }: RankingCarregandoProps) {
  return (
    <Cartao titulo={titulo} complemento={medida ?? <Osso largura={128} />}>
      <ol className={juntarClasses(styles.lista, comTitular && styles.comTitular)}>
        {Array.from({ length: linhas }, (_, ordem) => (
          <li key={ordem}>
            <span className={styles.unidade}>
              <Osso largura={54} />
            </span>
            <span className={styles.medida}>
              {comTitular ? (
                <span className={styles.titular}>
                  <Osso largura={variar(ordem, 74, 112)} />
                </span>
              ) : null}
              <Osso largura={`${100 - ordem * 9}%`} altura={comTitular ? 8 : 12} />
            </span>
            <strong>
              <Osso largura={20} />
            </strong>
          </li>
        ))}
      </ol>
    </Cartao>
  );
}
