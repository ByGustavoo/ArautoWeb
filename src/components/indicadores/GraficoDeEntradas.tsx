import { useRef, useState } from 'react';
import type { CSSProperties, FocusEvent, KeyboardEvent, PointerEvent } from 'react';
import { Cartao } from '@/components/ui/Cartao';
import { resumirDias } from '@/regras/indicadores';
import { descreverEntradasDoDia, linhasDaEscala, posicoesComData } from '@/regras/movimentoNoPeriodo';
import type { EntradasPorDiaResponseDTO } from '@/types/dto/dashboard';
import { formatarData, formatarDiaMes, formatarDiaPorExtenso } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { EtiquetaDosDias } from './ResumoDosDias';
import styles from './GraficoDeEntradas.module.css';

const DIAS_COM_BARRA_LARGA = 45;
const DIAS_DE_PONTA_A_PONTA = 7;
const ESPACO_DO_BALAO = 240;

interface DiaEmDestaque {
  posicao: number;
  centro: number;
  aEsquerda: boolean;
}

interface GraficoDeEntradasProps {
  dias: EntradasPorDiaResponseDTO[];
  hoje?: string;
}

export function GraficoDeEntradas({ dias, hoje }: GraficoDeEntradasProps) {
  const grafico = useRef<HTMLDivElement>(null);
  const [destaque, setDestaque] = useState<DiaEmDestaque | null>(null);
  const ultimo = dias.length - 1;
  const emDestaque = destaque ? dias[destaque.posicao] : undefined;
  const resumo = hoje ? resumirDias(dias, hoje) : null;
  const linhas = linhasDaEscala(Math.max(0, ...dias.map(({ visitantes, entregadores }) => visitantes + entregadores)));
  const topo = linhas[linhas.length - 1] ?? 1;
  const comData = posicoesComData(dias.length);
  const [penultima = 0, ultima = 0] = comData.slice(-2);
  const apertada = ultima - penultima < (comData[1] ?? 0) ? penultima : null;
  const altura = (total: number) => `${(total / topo) * 100}%`;

  const listarCentros = () =>
    [...(grafico.current?.querySelectorAll<HTMLElement>('[data-dia]') ?? [])].map(
      ({ offsetLeft, offsetWidth }) => offsetLeft + offsetWidth / 2,
    );

  const destacar = (posicao: number) => {
    const centro = listarCentros()[posicao];
    const largura = grafico.current?.clientWidth ?? 0;
    if (centro === undefined) return;
    setDestaque({ posicao, centro, aEsquerda: centro > largura / 2 && largura - centro < ESPACO_DO_BALAO });
  };

  const aoApontar = ({ clientX, currentTarget }: PointerEvent<HTMLDivElement>) => {
    const ponteiro = clientX - currentTarget.getBoundingClientRect().left;
    const distancias = listarCentros().map((centro) => Math.abs(centro - ponteiro));
    destacar(distancias.indexOf(Math.min(...distancias)));
  };

  const aoTeclar = (evento: KeyboardEvent) => {
    const atual = destaque?.posicao ?? ultimo;
    const destinos: Record<string, number> = {
      ArrowLeft: atual - 1,
      ArrowDown: atual - 1,
      ArrowRight: atual + 1,
      ArrowUp: atual + 1,
      Home: 0,
      End: ultimo,
    };
    if (evento.key === 'Escape') setDestaque(null);
    const destino = destinos[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    destacar(Math.min(ultimo, Math.max(0, destino)));
  };

  const aoFocar = ({ currentTarget }: FocusEvent<HTMLDivElement>) => {
    if (currentTarget.matches(':focus-visible')) destacar(destaque?.posicao ?? ultimo);
  };

  const doLeitor = dias[destaque?.posicao ?? ultimo];

  return (
    <Cartao
      titulo="Entradas por dia"
      etiqueta={resumo ? <EtiquetaDosDias {...resumo} /> : null}
      complemento={
        <ul className={styles.legenda}>
          <li className={styles.visitantes}>Visitantes</li>
          <li className={styles.entregadores}>Entregadores</li>
        </ul>
      }
    >
      <div className={styles.area}>
        <div
          ref={grafico}
          className={juntarClasses(
            styles.grafico,
            dias.length > DIAS_COM_BARRA_LARGA && styles.denso,
            dias.length < DIAS_DE_PONTA_A_PONTA && styles.folgado,
          )}
          role="slider"
          tabIndex={0}
          aria-label="Dia do gráfico"
          aria-valuemin={1}
          aria-valuemax={dias.length}
          aria-valuenow={(destaque?.posicao ?? ultimo) + 1}
          aria-valuetext={doLeitor ? descreverEntradasDoDia(doLeitor) : undefined}
          onPointerDown={aoApontar}
          onPointerMove={aoApontar}
          onPointerLeave={({ pointerType }) => {
            if (pointerType !== 'touch') setDestaque(null);
          }}
          onFocus={aoFocar}
          onBlur={() => setDestaque(null)}
          onKeyDown={aoTeclar}
        >
          {linhas.map((linha) => (
            <div key={linha} className={styles.linha} style={{ bottom: altura(linha) }}>
              <span>{linha}</span>
            </div>
          ))}
          {dias.map(({ dia, visitantes, entregadores }, posicao) => (
            <div
              key={dia}
              className={juntarClasses(styles.dia, emDestaque && emDestaque.dia !== dia && styles.apagado)}
              data-dia={dia}
            >
              {resumo?.maisCheio.dia === dia ? (
                <b className={styles.maior} style={{ bottom: altura(resumo.maisCheio.total) }} aria-hidden="true">
                  {resumo.maisCheio.total}
                </b>
              ) : null}
              {entregadores > 0 ? (
                <i className={styles.entregadores} style={{ height: altura(entregadores) }} />
              ) : null}
              {visitantes > 0 ? <i className={styles.visitantes} style={{ height: altura(visitantes) }} /> : null}
              {comData.includes(posicao) ? (
                <span className={juntarClasses(
                    styles.data,
                    posicao === apertada && styles.apertada,
                    dia === hoje && styles.hoje,
                  )}
                >
                  {dia === hoje ? 'Hoje' : formatarDiaMes(dia)}
                </span>
              ) : null}
            </div>
          ))}
          {resumo ? <div className={styles.media} style={{ bottom: altura(resumo.media) }} /> : null}
          {destaque && emDestaque ? (
            <div
              className={juntarClasses(styles.balao, destaque.aEsquerda && styles.antes)}
              style={{ '--centro': `${destaque.centro}px` } as CSSProperties}
            >
              <strong>{formatarDiaPorExtenso(emDestaque.dia)}</strong>
              <span className={styles.deVisitantes}>
                Visitantes <b>{emDestaque.visitantes}</b>
              </span>
              <span className={styles.deEntregadores}>
                Entregadores <b>{emDestaque.entregadores}</b>
              </span>
              <span className={styles.total}>
                Total <b>{emDestaque.visitantes + emDestaque.entregadores}</b>
              </span>
            </div>
          ) : null}
        </div>
        <div className="visually-hidden">
          <table>
            <caption>Entradas por dia</caption>
            <thead>
              <tr>
                <th scope="col">Dia</th>
                <th scope="col">Visitantes</th>
                <th scope="col">Entregadores</th>
              </tr>
            </thead>
            <tbody>
              {dias.map(({ dia, visitantes, entregadores }) => (
                <tr key={dia}>
                  <th scope="row">{formatarData(dia)}</th>
                  <td>{visitantes}</td>
                  <td>{entregadores}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Cartao>
  );
}
