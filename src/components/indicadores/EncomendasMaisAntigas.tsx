import { Link } from 'react-router-dom';
import { SeloDeDias } from '@/components/encomendas/SeloDeDias';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Cartao } from '@/components/ui/Cartao';
import { descreverEspera, descreverVolumes } from '@/regras/encomendas';
import { caminhos } from '@/routes/caminhos';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './EncomendasMaisAntigas.module.css';

const ENCOMENDAS_VISIVEIS = 3;

export function EncomendasMaisAntigas({ encomendas }: { encomendas: EncomendaPendenteResponseDTO[] }) {
  return (
    <Cartao
      titulo="Encomendas mais antigas"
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
          {encomendas.slice(0, ENCOMENDAS_VISIVEIS).map((encomenda) => {
            const { id, unidade, destinatario, transportadora, diasParada } = encomenda;
            return (
              <li key={id}>
                <strong className={styles.unidade}>{formatarUnidade(unidade)}</strong>
                <p className={styles.texto}>
                  <span className={styles.nome}>{destinatario}</span>
                  <span className={styles.detalhe}>
                    {[descreverVolumes(encomenda), transportadora].filter(Boolean).join(', ')}
                  </span>
                </p>
                <SeloDeDias dias={diasParada}>{descreverEspera(diasParada)}</SeloDeDias>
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
