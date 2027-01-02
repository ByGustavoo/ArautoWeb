import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode, RefObject } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { limitarDia, mesDe, moverPeloTeclado, mudarMes, semanasDoMes } from '@/regras/calendario';
import { formatarDiaPorExtenso, formatarMes } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { Botao } from './Botao';
import styles from './Calendario.module.css';

const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

interface PeriodoMarcado {
  inicio: string;
  fim: string | null;
}

function posicaoNoPeriodo(data: string, { inicio, fim }: PeriodoMarcado): string | undefined {
  if (data === inicio) return !fim || fim === inicio ? 'unico' : 'inicio';
  if (data === fim) return 'fim';
  return fim && data > inicio && data < fim ? 'dentro' : undefined;
}

type LadoDoCalendario = 'direita' | 'esquerda' | 'centro';

const LADOS: Record<LadoDoCalendario, string | undefined> = {
  direita: undefined,
  esquerda: styles.aEsquerda,
  centro: styles.noCentro,
};

interface CalendarioProps {
  painel: RefObject<HTMLDivElement>;
  dia: string | null;
  primeiroDia: string | null;
  ultimoDia: string;
  hoje: string;
  nota?: string;
  periodo?: PeriodoMarcado;
  topo?: ReactNode;
  rodape?: ReactNode;
  rotulo?: string;
  lado?: LadoDoCalendario;
  aoEscolher: (dia: string) => void;
}

export function Calendario({
  painel,
  dia,
  primeiroDia,
  ultimoDia,
  hoje,
  nota,
  periodo,
  topo,
  rodape,
  rotulo = 'Escolher o dia',
  lado = 'direita',
  aoEscolher,
}: CalendarioProps) {
  const [emFoco, setEmFoco] = useState(() => limitarDia(dia ?? hoje, primeiroDia, ultimoDia));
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
      className={juntarClasses(styles.painel, LADOS[lado])}
      role="dialog"
      aria-label={rotulo}
      tabIndex={-1}
      onKeyDown={aoTeclar}
    >
      {topo}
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
              {semana.map((data, posicao) => {
                if (!data) return <td key={posicao} role="gridcell" />;
                const noPeriodo = periodo ? posicaoNoPeriodo(data, periodo) : undefined;
                const marcada = periodo ? noPeriodo !== undefined : data === dia;
                return (
                  <td key={posicao} role="gridcell" aria-selected={marcada} data-periodo={noPeriodo}>
                    <button
                      type="button"
                      className={styles.dia}
                      tabIndex={data === emFoco ? 0 : -1}
                      disabled={data !== limitarDia(data, primeiroDia, ultimoDia)}
                      aria-label={formatarDiaPorExtenso(data)}
                      aria-current={data === hoje ? 'date' : undefined}
                      onClick={() => {
                        setEmFoco(data);
                        aoEscolher(data);
                      }}
                    >
                      {Number(data.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {nota ? <p className={styles.nota}>{nota}</p> : null}
      {rodape ? <div className={styles.rodape}>{rodape}</div> : null}
    </div>
  );
}
