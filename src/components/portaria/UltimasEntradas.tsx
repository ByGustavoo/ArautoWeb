import { Link } from 'react-router-dom';
import { Placa } from '@/components/comum/Placa';
import { Cartao } from '@/components/ui/Cartao';
import { caminhos } from '@/routes/caminhos';
import type { EntradaResponseDTO } from '@/types/dto/portaria';
import { formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { AvisoDaLista, ListaCarregando } from './EstadosDaLista';
import styles from './ListasDaPortaria.module.css';

function descreverPessoa({ tipo, empresa }: EntradaResponseDTO): string {
  if (tipo === 'VISITANTE') return 'Visitante';
  return empresa ? `Entregador, ${empresa}` : 'Entregador';
}

interface UltimasEntradasProps {
  entradas: EntradaResponseDTO[] | undefined;
  className?: string;
}

export function UltimasEntradas({ entradas, className }: UltimasEntradasProps) {
  return (
    <Cartao
      className={className}
      titulo="Últimas entradas"
      complemento={
        entradas?.length ? (
          <Link className={styles.ligacao} to={caminhos.entradas}>
            {entradas.length === 1 ? 'Ver a entrada de hoje' : `Ver as ${entradas.length} de hoje`}
          </Link>
        ) : null
      }
    >
      {!entradas ? <ListaCarregando linhas={5} /> : null}
      {entradas?.length === 0 ? (
        <AvisoDaLista titulo="Nenhuma entrada hoje" texto="As entradas que você registrar aparecem aqui." />
      ) : null}
      {entradas?.length ? (
        <ul className={styles.entradas}>
          {entradas.map((entrada) => (
            <li key={entrada.id} className={styles.linha}>
              <time className={styles.hora} dateTime={entrada.dataHora}>
                {formatarHora(entrada.dataHora)}
              </time>
              <span className={styles.pessoa}>
                <span className={styles.nome}>{entrada.nome}</span>
                <span className={styles.detalhe}>{descreverPessoa(entrada)}</span>
              </span>
              <span className={styles.destino}>
                {entrada.placa ? <Placa>{entrada.placa}</Placa> : null}
                <span className={styles.unidade}>{formatarUnidade(entrada.unidade)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </Cartao>
  );
}
