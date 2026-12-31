import { Osso } from '@/components/ui/Esqueleto';
import { IconeRedondo } from '@/components/ui/IconeRedondo';
import trilha from '@/components/ui/Trilha.module.css';
import { agruparPorEspera, descreverEspera, descreverVolumes, grupoDaEspera, tomDaEspera } from '@/regras/encomendas';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { comMaiuscula } from '@/utils/comMaiuscula';
import { formatarDiaMes, formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import { iconeDaEncomenda } from './icones';
import styles from './Listas.module.css';
import { SeloDeDias } from './SeloDeDias';
import tons from './Tons.module.css';

const GRUPOS_CARREGANDO = [3, 6, 2];

function escreverChegada({ chegada, diasParada }: EncomendaPendenteResponseDTO): string {
  return grupoDaEspera(diasParada) === 'HOJE'
    ? `Chegou às ${formatarHora(chegada)}`
    : `Chegou em ${formatarDiaMes(chegada)}`;
}

interface ListaDePendentesProps {
  encomendas: EncomendaPendenteResponseDTO[];
  idEscolhida: number | null;
  aoEscolher: (id: number) => void;
}

export function ListaDePendentes({ encomendas, idEscolhida, aoEscolher }: ListaDePendentesProps) {
  return (
    <div className={juntarClasses(trilha.trilha, styles.pendentes)}>
      {agruparPorEspera(encomendas).map(({ grupo, titulo, itens }) => (
        <section key={grupo} className={trilha.grupo} aria-label={titulo}>
          <header className={trilha.marca} data-revela>
            <h2>{titulo}</h2>
            <p>
              {itens.length} {itens.length === 1 ? 'encomenda' : 'encomendas'}
            </p>
          </header>
          <ul className={trilha.fio}>
            {itens.map((encomenda) => {
              const { id, unidade, destinatario, transportadora, descricao, diasParada } = encomenda;
              const escolhida = id === idEscolhida;
              return (
                <li key={id} className={juntarClasses(trilha.registro, escolhida && trilha.escolhida)}>
                  <IconeRedondo
                    icone={iconeDaEncomenda(descricao)}
                    tom={tons[tomDaEspera(diasParada)]}
                    className={trilha.icone}
                  />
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
                      <p>{[descreverVolumes(encomenda), transportadora].filter(Boolean).join(', ')}</p>
                    </div>
                    <span className={styles.chegada}>{escreverChegada(encomenda)}</span>
                    <span className={styles.espera}>
                      <SeloDeDias dias={diasParada}>{comMaiuscula(descreverEspera(diasParada))}</SeloDeDias>
                    </span>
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

export function PendentesCarregando() {
  return (
    <div className={juntarClasses(trilha.trilha, styles.pendentes)}>
      {GRUPOS_CARREGANDO.map((quantas, grupo) => (
        <section key={grupo} className={trilha.grupo}>
          <header className={trilha.marca}>
            <h2>
              <Osso largura={variar(grupo, 60, 104)} />
            </h2>
            <p>
              <Osso largura={92} />
            </p>
          </header>
          <ul className={trilha.fio}>
            {Array.from({ length: quantas }, (_, linha) => (
              <li key={linha} className={trilha.registro}>
                <Osso largura={40} altura={40} className={trilha.redondo} />
                <article className={juntarClasses(trilha.caixa, styles.caixa)}>
                  <strong className={styles.unidade}>
                    <Osso largura={70} />
                  </strong>
                  <div className={trilha.quem}>
                    <Osso largura={variar(linha + grupo, 86, 126)} />
                    <p>
                      <Osso largura={variar(linha + grupo + 2, 96, 158)} />
                    </p>
                  </div>
                  <span className={styles.chegada}>
                    <Osso largura={112} />
                  </span>
                  <span className={styles.espera}>
                    <Osso largura={variar(linha + grupo, 46, 72)} />
                  </span>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
