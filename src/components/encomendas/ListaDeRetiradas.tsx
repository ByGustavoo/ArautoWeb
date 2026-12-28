import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { agruparPorDia, descreverVolumes } from '@/regras/encomendas';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import { formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Encomendas.module.css';

interface ListaDeRetiradasProps {
  retiradas: RetiradaResponseDTO[];
  busca: string;
  idEscolhida: number | null;
  aoEscolher: (id: number) => void;
}

export function ListaDeRetiradas({ retiradas, busca, idEscolhida, aoEscolher }: ListaDeRetiradasProps) {
  if (retiradas.length === 0) {
    return busca.trim() ? (
      <AvisoDaLista
        titulo={`Nenhuma retirada com “${busca.trim()}”`}
        texto="Confira a unidade, o nome ou a transportadora."
      />
    ) : (
      <AvisoDaLista titulo="Nenhuma retirada ainda" texto="Quando uma encomenda for entregue, ela aparece aqui." />
    );
  }

  return agruparPorDia(retiradas, AGORA_FICTICIO).map(({ dia, titulo, itens }) => (
    <section key={dia} className={styles.dia} aria-label={titulo}>
      <header>
        <h2>{titulo}</h2>
        <p>
          {itens.length} {itens.length === 1 ? 'retirada' : 'retiradas'}
        </p>
      </header>
      <ul className={styles.lista}>
        {itens.map((retirada) => {
          const { id, unidade, destinatario, transportadora, retiradaPor, retiradaEm, entreguePor } = retirada;
          return (
            <li key={id}>
              <button
                type="button"
                className={juntarClasses(styles.linha, styles.linhaDeRetirada)}
                aria-current={id === idEscolhida || undefined}
                onClick={() => aoEscolher(id)}
              >
                <span className={styles.unidade}>{formatarUnidade(unidade)}</span>
                <span className={styles.texto}>
                  <span className={styles.nome}>{destinatario}</span>
                  <span className={styles.detalhe}>
                    {[descreverVolumes(retirada), transportadora].filter(Boolean).join(', ')}
                  </span>
                </span>
                <span className={juntarClasses(styles.texto, styles.quemRetirou)}>
                  <span className={styles.nome}>{retiradaPor} retirou</span>
                  <span className={styles.detalhe}>
                    Às {formatarHora(retiradaEm)}, entregue por {entreguePor}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}
