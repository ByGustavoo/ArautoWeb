import { Placa } from '@/components/comum/Placa';
import { descreverTipo } from '@/regras/entradas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { SeloDaEntrada } from './SeloDaEntrada';
import styles from './Entradas.module.css';

interface TabelaDeEntradasProps {
  entradas: RegistroDeEntradaResponseDTO[];
  idEscolhida: number | null;
  aoEscolher: (id: number) => void;
}

export function TabelaDeEntradas({ entradas, idEscolhida, aoEscolher }: TabelaDeEntradasProps) {
  return (
    <table className={styles.tabela}>
      <thead>
        <tr>
          <th scope="col" className={styles.colunaHora}>
            Hora
          </th>
          <th scope="col">Nome</th>
          <th scope="col" className={styles.colunaTipo}>
            Tipo
          </th>
          <th scope="col" className={styles.colunaPlaca}>
            Placa
          </th>
          <th scope="col" className={styles.colunaUnidade}>
            Unidade
          </th>
          <th scope="col" className={styles.colunaQuem}>
            Quem liberou
          </th>
        </tr>
      </thead>
      <tbody>
        {entradas.map((entrada) => {
          const { id, nome, dataHora, placa, unidade, liberadoPor, situacao } = entrada;
          const escolhida = id === idEscolhida;
          return (
            <tr
              key={id}
              className={juntarClasses(escolhida && styles.escolhida, situacao === 'ANULADA' && styles.anulada)}
              onClick={() => aoEscolher(id)}
            >
              <td className={styles.hora}>
                <time dateTime={dataHora}>{formatarHora(dataHora)}</time>
              </td>
              <td>
                <button type="button" className={styles.nome} aria-current={escolhida || undefined}>
                  {nome}
                </button>
                <span className={styles.tipoJunto}>{descreverTipo(entrada)}</span>
                <span className={styles.seloJunto}>
                  <SeloDaEntrada situacao={situacao} />
                </span>
              </td>
              <td className={styles.colunaTipo}>{descreverTipo(entrada)}</td>
              <td className={styles.colunaPlaca}>{placa ? <Placa>{placa}</Placa> : null}</td>
              <td className={styles.unidade}>
                {unidade ? formatarUnidade(unidade) : null}
                {placa ? (
                  <span className={styles.placaJunto}>
                    <Placa>{placa}</Placa>
                  </span>
                ) : null}
              </td>
              <td className={styles.colunaQuem}>
                {situacao === 'REGISTRADA' ? liberadoPor : <SeloDaEntrada situacao={situacao} />}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
