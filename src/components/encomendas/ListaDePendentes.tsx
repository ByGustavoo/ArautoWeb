import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { descreverEspera, descreverVolumes } from '@/regras/encomendas';
import { Osso } from '@/components/ui/Esqueleto';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { variar } from '@/utils/variar';
import { SeloDeDias } from './SeloDeDias';
import styles from './Encomendas.module.css';

const LINHAS_CARREGANDO = 14;

interface ListaDePendentesProps {
  encomendas: EncomendaPendenteResponseDTO[];
  busca: string;
  idEscolhida: number | null;
  aoEscolher: (id: number) => void;
}

function escreverEspera(dias: number): string {
  const texto = descreverEspera(dias);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function ListaDePendentes({ encomendas, busca, idEscolhida, aoEscolher }: ListaDePendentesProps) {
  if (encomendas.length === 0) {
    return busca.trim() ? (
      <AvisoDaLista
        titulo={`Nenhuma encomenda com “${busca.trim()}”`}
        texto="Confira a unidade, o nome ou a transportadora."
      />
    ) : (
      <AvisoDaLista titulo="Nenhuma encomenda para retirar" texto="Quando uma chegar, ela aparece aqui." />
    );
  }

  return (
    <ul className={styles.lista}>
      {encomendas.map((encomenda) => {
        const { id, unidade, destinatario, transportadora, diasParada } = encomenda;
        return (
          <li key={id}>
            <button
              type="button"
              className={styles.linha}
              aria-current={id === idEscolhida || undefined}
              onClick={() => aoEscolher(id)}
            >
              <span className={styles.unidade}>{formatarUnidade(unidade)}</span>
              <span className={styles.texto}>
                <span className={styles.nome}>{destinatario}</span>
                <span className={styles.detalhe}>
                  {[descreverVolumes(encomenda), transportadora].filter(Boolean).join(', ')}
                </span>
              </span>
              <SeloDeDias dias={diasParada}>{escreverEspera(diasParada)}</SeloDeDias>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function PendentesCarregando() {
  return (
    <ul className={styles.lista}>
      {Array.from({ length: LINHAS_CARREGANDO }, (_, linha) => (
        <li key={linha}>
          <div className={styles.linha}>
            <span className={styles.unidade}>
              <Osso largura={62} />
            </span>
            <span className={styles.texto}>
              <span className={styles.nome}>
                <Osso largura={variar(linha, 72, 118)} />
              </span>
              <span className={styles.detalhe}>
                <Osso largura={variar(linha + 5, 92, 150)} />
              </span>
            </span>
            <Osso largura={variar(linha, 52, 78)} altura={14} />
          </div>
        </li>
      ))}
    </ul>
  );
}
