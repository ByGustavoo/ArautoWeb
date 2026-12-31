import { UserRoundCheck } from 'lucide-react';
import { IconeRedondo } from '@/components/ui/IconeRedondo';
import trilha from '@/components/ui/Trilha.module.css';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { agruparPorDia, descreverVolumes } from '@/regras/encomendas';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import { formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { iconeDaEncomenda } from './icones';
import styles from './Listas.module.css';
import tons from './Tons.module.css';

interface ListaDeRetiradasProps {
  retiradas: RetiradaResponseDTO[];
  idEscolhida: number | null;
  aoEscolher: (id: number) => void;
}

export function ListaDeRetiradas({ retiradas, idEscolhida, aoEscolher }: ListaDeRetiradasProps) {
  return (
    <div className={juntarClasses(trilha.trilha, styles.retiradas)}>
      {agruparPorDia(retiradas, AGORA_FICTICIO).map(({ dia, titulo, itens }) => (
        <section key={dia} className={trilha.grupo} aria-label={titulo}>
          <header className={trilha.marca} data-revela>
            <h2>{titulo}</h2>
            <p>
              {itens.length} {itens.length === 1 ? 'retirada' : 'retiradas'}
            </p>
          </header>
          <ul className={trilha.fio}>
            {itens.map((retirada) => {
              const { id, unidade, destinatario, transportadora, descricao, retiradaPor, retiradaEm } = retirada;
              const escolhida = id === idEscolhida;
              return (
                <li key={id} className={juntarClasses(trilha.registro, escolhida && trilha.escolhida)}>
                  <IconeRedondo icone={iconeDaEncomenda(descricao)} tom={tons.entregue} className={trilha.icone} />
                  <article className={juntarClasses(trilha.caixa, styles.caixa)}>
                    <strong className={styles.unidade}>{formatarUnidade(unidade)}</strong>
                    <div className={trilha.quem}>
                      <button
                        type="button"
                        className={trilha.nome}
                        aria-current={escolhida || undefined}
                        onClick={() => aoEscolher(id)}
                      >
                        {destinatario}
                      </button>
                      <p>{[descreverVolumes(retirada), transportadora].filter(Boolean).join(', ')}</p>
                    </div>
                    <div className={styles.retirou}>
                      <UserRoundCheck size={17} strokeWidth={2} aria-hidden="true" />
                      <div>
                        <strong>{retiradaPor}</strong>
                        <p>Retirou às {formatarHora(retiradaEm)}</p>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
