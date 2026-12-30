import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Ramal } from '@/components/comum/Ramal';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { ROTULO_DA_CATEGORIA } from '@/constants/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { DIAS_PARA_DESTACAR_ENCOMENDA, descreverEspera, descreverVolumes } from '@/regras/encomendas';
import { caminhos } from '@/routes/caminhos';
import type { EncomendaPendenteResponseDTO, RecadoResponseDTO } from '@/types/dto/portaria';
import { formatarMomento } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { variar } from '@/utils/variar';
import styles from './PendenciasDaPortaria.module.css';

const TITULO_DOS_RECADOS = 'Recados em aberto';
const TITULO_DAS_ENCOMENDAS = 'Encomendas mais antigas';
const RECADOS_VISIVEIS = 3;
const ENCOMENDAS_CARREGANDO = 4;

interface PendenciasDaPortariaProps {
  recados: RecadoResponseDTO[];
  encomendas: EncomendaPendenteResponseDTO[];
}

export function PendenciasDaPortaria({ recados, encomendas }: PendenciasDaPortariaProps) {
  return (
    <div className={styles.pendencias}>
      <Bloco
        titulo={TITULO_DOS_RECADOS}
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
        titulo={TITULO_DAS_ENCOMENDAS}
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

export function PendenciasCarregando() {
  return (
    <Esqueleto anunciado className={styles.pendencias}>
      <Bloco titulo={TITULO_DOS_RECADOS} vazio={null} ligacao={null}>
        <ul className={styles.recados}>
          {Array.from({ length: RECADOS_VISIVEIS }, (_, linha) => (
            <li key={linha}>
              <p className={styles.texto}>
                <Osso largura={`${variar(linha, 88, 98)}%`} /> <Osso largura={`${variar(linha, 48, 80)}%`} />
              </p>
              <p className={styles.detalhe}>
                <Osso largura={`${variar(linha + 2, 62, 80)}%`} />
              </p>
            </li>
          ))}
        </ul>
      </Bloco>
      <Bloco titulo={TITULO_DAS_ENCOMENDAS} vazio={null} ligacao={<Osso largura={48} altura={11} />}>
        <ul className={styles.encomendas}>
          {Array.from({ length: ENCOMENDAS_CARREGANDO }, (_, linha) => (
            <li key={linha}>
              <div className={styles.encomenda}>
                <strong>
                  <Osso largura={58} />
                </strong>
                <p className={styles.detalhe}>
                  <Osso largura={variar(linha, 150, 194)} />
                </p>
              </div>
              <Osso largura={52} altura={14} />
            </li>
          ))}
        </ul>
      </Bloco>
    </Esqueleto>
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
