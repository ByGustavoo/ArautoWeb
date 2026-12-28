import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Ramal } from '@/components/comum/Ramal';
import { ROTULO_DA_CATEGORIA } from '@/constants/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { DIAS_PARA_DESTACAR_ENCOMENDA, descreverEspera, descreverVolumes } from '@/regras/encomendas';
import { caminhos } from '@/routes/caminhos';
import type { EncomendaPendenteResponseDTO, RecadoResponseDTO } from '@/types/dto/portaria';
import { formatarMomento } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './PendenciasDaPortaria.module.css';

const RECADOS_VISIVEIS = 3;

interface PendenciasDaPortariaProps {
  recados: RecadoResponseDTO[];
  encomendas: EncomendaPendenteResponseDTO[];
}

export function PendenciasDaPortaria({ recados, encomendas }: PendenciasDaPortariaProps) {
  return (
    <div className={styles.pendencias}>
      <Bloco
        titulo="Recados em aberto"
        vazio={recados.length === 0 ? 'Nenhum recado em aberto.' : null}
        ligacao={
          recados.length > RECADOS_VISIVEIS ? (
            <Link to={caminhos.passagemDeTurno}>Ver os {recados.length}</Link>
          ) : null
        }
      >
        <ul className={styles.recados}>
          {recados.slice(0, RECADOS_VISIVEIS).map(({ id, texto, categoria, autor, dataHora, lido }) => (
            <li key={id}>
              <p className={styles.texto}>
                {lido ? null : <span className={styles.novo}>Novo</span>}
                {texto}
              </p>
              <p className={styles.detalhe}>
                {ROTULO_DA_CATEGORIA[categoria]}, {autor}, {formatarMomento(dataHora, AGORA_FICTICIO)}
              </p>
            </li>
          ))}
        </ul>
      </Bloco>

      <Bloco
        titulo="Encomendas mais antigas"
        vazio={encomendas.length === 0 ? 'Nenhuma encomenda pendente.' : null}
        ligacao={
          encomendas.length > 1 ? <Link to={caminhos.encomendas}>Ver as {encomendas.length}</Link> : null
        }
      >
        <ul className={styles.encomendas}>
          {encomendas.map(({ id, unidade, destinatario, volumes, descricao, diasParada, ramal }) => (
            <li key={id}>
              <div className={styles.encomenda}>
                <strong>{formatarUnidade(unidade)}</strong>
                <p className={styles.detalhe}>
                  {destinatario}, {descreverVolumes({ volumes, descricao })},{' '}
                  <span className={diasParada >= DIAS_PARA_DESTACAR_ENCOMENDA ? styles.parada : styles.dias}>
                    {descreverEspera(diasParada)}
                  </span>
                </p>
              </div>
              <Ramal compacto>{ramal}</Ramal>
            </li>
          ))}
        </ul>
      </Bloco>
    </div>
  );
}

interface BlocoProps {
  titulo: string;
  vazio: string | null;
  ligacao: ReactNode;
  children: ReactNode;
}

function Bloco({ titulo, vazio, ligacao, children }: BlocoProps) {
  return (
    <section className={styles.bloco}>
      <header className={styles.topo}>
        <h2>{titulo}</h2>
        {ligacao}
      </header>
      {vazio ? <p className={styles.vazio}>{vazio}</p> : children}
    </section>
  );
}
