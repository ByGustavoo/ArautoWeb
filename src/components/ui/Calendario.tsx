import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { limitarDia, mesDe, moverPeloTeclado, mudarMes, semanasDoMes } from '@/regras/calendario';
import { formatarDiaMes, formatarDiaPorExtenso, formatarMes } from '@/utils/datas';
import { Botao } from './Botao';
import styles from './Calendario.module.css';

const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

interface CalendarioProps {
  painel: RefObject<HTMLDivElement>;
  dia: string;
  primeiroDia: string | null;
  ultimoDia: string;
  aoEscolher: (dia: string) => void;
}

export function Calendario({ painel, dia, primeiroDia, ultimoDia, aoEscolher }: CalendarioProps) {
  const [emFoco, setEmFoco] = useState(dia);
  const idDoMes = useId();
  const grade = useRef<HTMLTableElement>(null);
  const mes = mesDe(emFoco);

  const irPara = (novo: string) => setEmFoco(limitarDia(novo, primeiroDia, ultimoDia));

  const aoTeclar = (evento: KeyboardEvent) => {
    const novo = moverPeloTeclado(emFoco, evento.key);
    if (!novo) return;
    evento.preventDefault();
    irPara(novo);
    requestAnimationFrame(() => grade.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
  };

  return (
    <div
      ref={painel}
      className={styles.painel}
      role="dialog"
      aria-label="Escolher o dia"
      tabIndex={-1}
      onKeyDown={aoTeclar}
    >
      <header className={styles.topo}>
        <Botao
          variante="secondary"
          tamanho="sm"
          icone={ChevronLeft}
          aria-label="Mês anterior"
          disabled={primeiroDia !== null && mes <= mesDe(primeiroDia)}
          onClick={() => irPara(mudarMes(emFoco, -1))}
        />
        <strong id={idDoMes} aria-live="polite">
          {formatarMes(emFoco)}
        </strong>
        <Botao
          variante="secondary"
          tamanho="sm"
          icone={ChevronRight}
          aria-label="Próximo mês"
          disabled={mes >= mesDe(ultimoDia)}
          onClick={() => irPara(mudarMes(emFoco, 1))}
        />
      </header>
      <table ref={grade} className={styles.grade} role="grid" aria-labelledby={idDoMes}>
        <thead>
          <tr>
            {DIAS_DA_SEMANA.map((nome) => (
              <th key={nome} scope="col" abbr={nome}>
                {nome.charAt(0)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanasDoMes(mes).map((semana, indice) => (
            <tr key={indice}>
              {semana.map((data, posicao) => (
                <td key={posicao} role="gridcell" aria-selected={data ? data === dia : undefined}>
                  {data ? (
                    <button
                      type="button"
                      className={styles.dia}
                      tabIndex={data === emFoco ? 0 : -1}
                      disabled={data !== limitarDia(data, primeiroDia, ultimoDia)}
                      aria-label={formatarDiaPorExtenso(data)}
                      aria-current={data === ultimoDia ? 'date' : undefined}
                      onClick={() => aoEscolher(data)}
                    >
                      {Number(data.slice(8))}
                    </button>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {primeiroDia ? <p className={styles.nota}>Há registros desde {formatarDiaMes(primeiroDia)}.</p> : null}
    </div>
  );
}
