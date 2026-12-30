import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { SeloDeDias } from '@/components/encomendas/SeloDeDias';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Cartao } from '@/components/ui/Cartao';
import { Osso } from '@/components/ui/Esqueleto';
import { descreverEspera, descreverVolumes } from '@/regras/encomendas';
import { caminhos } from '@/routes/caminhos';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { variar } from '@/utils/variar';
import styles from './EncomendasMaisAntigas.module.css';

const TITULO = 'Encomendas mais antigas';
const ENCOMENDAS_VISIVEIS = 5;

export function EncomendasMaisAntigas({ encomendas }: { encomendas: EncomendaPendenteResponseDTO[] }) {
  return (
    <Cartao
      titulo={TITULO}
      complemento={
        encomendas.length > 0 ? (
          <Link className={styles.ligacao} to={caminhos.encomendas} aria-label="Ver todas as encomendas pendentes">
            Ver todas
          </Link>
        ) : null
      }
    >
      {encomendas.length > 0 ? (
        <ul className={styles.lista}>
          {encomendas.slice(0, ENCOMENDAS_VISIVEIS).map((encomenda, ordem) => {
            const { id, unidade, destinatario, transportadora, diasParada } = encomenda;
            return (
              <li key={id} style={{ '--ordem': ordem } as CSSProperties}>
                <strong className={styles.unidade}>{formatarUnidade(unidade)}</strong>
                <p className={styles.texto}>
                  <span className={styles.nome}>{destinatario}</span>
                  <span className={styles.detalhe}>{transportadora ?? descreverVolumes(encomenda)}</span>
                </p>
                <SeloDeDias dias={diasParada} sempreComRelogio>
                  {descreverEspera(diasParada)}
                </SeloDeDias>
              </li>
            );
          })}
        </ul>
      ) : (
        <AvisoDaLista titulo="Nenhuma encomenda pendente" texto="Quando uma chegar, ela aparece aqui." />
      )}
    </Cartao>
  );
}

export function EncomendasCarregando() {
  return (
    <Cartao titulo={TITULO} complemento={<Osso largura={56} />}>
      <ul className={styles.lista}>
        {Array.from({ length: ENCOMENDAS_VISIVEIS }, (_, ordem) => (
          <li key={ordem}>
            <strong className={styles.unidade}>
              <Osso largura={54} />
            </strong>
            <p className={styles.texto}>
              <span className={styles.nome}>
                <Osso largura={variar(ordem, 84, 122)} />
              </span>
              <span className={styles.detalhe}>
                <Osso largura={variar(ordem + 2, 48, 86)} />
              </span>
            </p>
            <Osso largura={74} altura={24} />
          </li>
        ))}
      </ul>
    </Cartao>
  );
}
