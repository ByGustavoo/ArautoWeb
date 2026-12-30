import { useRef, useState } from 'react';
import type { CSSProperties, FocusEvent, KeyboardEvent, PointerEvent } from 'react';
import { Cartao } from '@/components/ui/Cartao';
import { Osso } from '@/components/ui/Esqueleto';
import { contarBarras, contemDia, montarBarras, mostraPorSemana, nomearBarra } from '@/regras/barrasDoGrafico';
import type { BarraDoGrafico } from '@/regras/barrasDoGrafico';
import { resumirDias } from '@/regras/indicadores';
import {
  alturaDeOndeSai,
  descreverContagem,
  linhasDaEscala,
  posicoesComData,
} from '@/regras/movimentoNoPeriodo';
import type { EntradasPorDiaResponseDTO } from '@/types/dto/dashboard';
import { formatarData, formatarDiaMes } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import { EtiquetaCarregando, EtiquetaDosDias } from './ResumoDosDias';
import styles from './GraficoDeEntradas.module.css';

const BARRAS_DE_PONTA_A_PONTA = 7;
const SEMANAS_ENTRE_DATAS_NO_CELULAR = 4;
const ESPACO_DO_BALAO = 240;

interface BarraEmDestaque {
  posicao: number;
  centro: number;
  aEsquerda: boolean;
}

interface Desenho {
  chave: string;
  alturas: number[];
  anteriores: number[];
}

interface GraficoDeEntradasProps {
  dias: EntradasPorDiaResponseDTO[];
  hoje?: string;
}

function intitular(porSemana: boolean): string {
  return porSemana ? 'Entradas por semana' : 'Entradas por dia';
}

function arrumarBarras(barras: number, porSemana: boolean): string {
  return juntarClasses(
    styles.grafico,
    porSemana ? styles.semanal : barras < BARRAS_DE_PONTA_A_PONTA && styles.folgado,
  );
}

function somar({ visitantes, entregadores }: BarraDoGrafico): number {
  return visitantes + entregadores;
}

function Legenda() {
  return (
    <ul className={styles.legenda}>
      <li className={styles.visitantes}>Visitantes</li>
      <li className={styles.entregadores}>Entregadores</li>
    </ul>
  );
}

export function GraficoCarregando({ dias, comResumo = false }: { dias: number; comResumo?: boolean }) {
  const porSemana = mostraPorSemana(dias);
  const barras = contarBarras(dias);
  const [minimo, maximo] = porSemana ? [62, 74] : [48, 82];

  return (
    <Cartao titulo={intitular(porSemana)} etiqueta={comResumo ? <EtiquetaCarregando /> : null} complemento={<Legenda />}>
      <div className={styles.area}>
        <div className={arrumarBarras(barras, porSemana)}>
          {Array.from({ length: barras }, (_, posicao) => (
            <div key={posicao} className={styles.coluna}>
              <Osso className={styles.barraDoOsso} altura={`${variar(posicao, minimo, maximo)}%`} />
            </div>
          ))}
        </div>
      </div>
    </Cartao>
  );
}

export function GraficoDeEntradas({ dias, hoje }: GraficoDeEntradasProps) {
  const grafico = useRef<HTMLDivElement>(null);
  const [destaque, setDestaque] = useState<BarraEmDestaque | null>(null);
  const porSemana = mostraPorSemana(dias.length);
  const barras = montarBarras(dias);
  const titulo = intitular(porSemana);
  const ultimo = barras.length - 1;
  const emDestaque = destaque ? barras[destaque.posicao] : undefined;
  const resumo = hoje ? resumirDias(dias, hoje) : null;
  const linhas = linhasDaEscala(Math.max(0, ...barras.map(somar)));
  const topo = linhas[linhas.length - 1] ?? 1;
  const comData = porSemana ? barras.map((_, posicao) => posicao) : posicoesComData(barras.length);
  const [penultima = 0, ultima = 0] = comData.slice(-2);
  const apertada = ultima - penultima < (comData[1] ?? 0) ? penultima : null;
  const altura = (total: number) => `${(total / topo) * 100}%`;
  const chave = `${dias[0]?.dia}-${dias.at(-1)?.dia}`;
  const maior = Math.max(...barras.map(somar));
  const alturas = barras.map((barra) => somar(barra) / topo);
  const [desenho, setDesenho] = useState<Desenho>({ chave, alturas, anteriores: [] });
  if (desenho.chave !== chave) {
    setDesenho({ chave, alturas, anteriores: desenho.alturas });
    setDestaque(null);
  }

  const listarCentros = () =>
    [...(grafico.current?.querySelectorAll<HTMLElement>('[data-barra]') ?? [])].map(
      ({ offsetLeft, offsetWidth }) => offsetLeft + offsetWidth / 2,
    );

  const destacar = (posicao: number) => {
    const centro = listarCentros()[posicao];
    const largura = grafico.current?.clientWidth ?? 0;
    if (centro === undefined) return;
    setDestaque({ posicao, centro, aEsquerda: centro > largura / 2 && largura - centro < ESPACO_DO_BALAO });
  };

  const destacarDia = (procurado: string | null) => {
    if (procurado) destacar(barras.findIndex((barra) => contemDia(barra, procurado)));
    else setDestaque(null);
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

  const nomear = (barra: BarraDoGrafico) => nomearBarra(barra, porSemana, hoje);
  const doLeitor = barras[destaque?.posicao ?? ultimo];

  return (
    <Cartao
      titulo={titulo}
      etiqueta={resumo ? <EtiquetaDosDias {...resumo} aoDestacar={destacarDia} /> : null}
      complemento={<Legenda />}
    >
      <div className={styles.area}>
        <div
          ref={grafico}
          className={arrumarBarras(barras.length, porSemana)}
          role="slider"
          tabIndex={0}
          aria-label={porSemana ? 'Semana do gráfico' : 'Dia do gráfico'}
          aria-valuemin={1}
          aria-valuemax={barras.length}
          aria-valuenow={(destaque?.posicao ?? ultimo) + 1}
          aria-valuetext={doLeitor ? descreverContagem(nomear(doLeitor), doLeitor) : undefined}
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
          {barras.map((barra, posicao) => {
            const { inicio, visitantes, entregadores } = barra;
            const total = somar(barra);
            const saida = alturaDeOndeSai(desenho.anteriores, posicao, barras.length);
            const ehAtual = contemDia(barra, hoje);
            const ehMaior = porSemana ? total === maior : resumo?.maisCheio.dia === inicio;
            return (
              <div
                key={`${chave} ${inicio}`}
                className={juntarClasses(styles.coluna, emDestaque && emDestaque.inicio !== inicio && styles.apagado)}
                data-barra
              >
                {total > 0 ? (
                  <span
                    className={styles.barra}
                    style={
                      {
                        height: altura(total),
                        '--saida': (saida * topo) / total,
                        '--ordem': posicao / barras.length,
                      } as CSSProperties
                    }
                  >
                    {entregadores > 0 ? <i className={styles.entregadores} style={{ flexGrow: entregadores }} /> : null}
                    {visitantes > 0 ? <i className={styles.visitantes} style={{ flexGrow: visitantes }} /> : null}
                  </span>
                ) : null}
                {ehMaior || (porSemana && total > 0) ? (
                  <b className={juntarClasses(styles.valor, ehMaior && styles.maior)} style={{ bottom: altura(total) }} aria-hidden="true">
                    {total}
                  </b>
                ) : null}
                {comData.includes(posicao) ? (
                  <span
                    className={juntarClasses(
                      styles.data,
                      !porSemana && posicao === apertada && styles.apertada,
                      porSemana && (ultimo - posicao) % 2 > 0 && styles.alternada,
                      porSemana && (ultimo - posicao) % SEMANAS_ENTRE_DATAS_NO_CELULAR > 0 && styles.espacada,
                      porSemana && ultimo - posicao === SEMANAS_ENTRE_DATAS_NO_CELULAR && styles.penultima,
                      ehAtual && styles.atual,
                    )}
                  >
                    {!ehAtual ? formatarDiaMes(inicio) : porSemana ? 'Esta semana' : 'Hoje'}
                  </span>
                ) : null}
              </div>
            );
          })}
          {resumo && !porSemana ? <div className={styles.media} style={{ bottom: altura(resumo.media) }} /> : null}
          {destaque && emDestaque ? (
            <div
              className={juntarClasses(styles.balao, destaque.aEsquerda && styles.antes)}
              style={{ '--centro': `${destaque.centro}px` } as CSSProperties}
            >
              <strong>{nomear(emDestaque)}</strong>
              <span className={styles.deVisitantes}>
                Visitantes <b>{emDestaque.visitantes}</b>
              </span>
              <span className={styles.deEntregadores}>
                Entregadores <b>{emDestaque.entregadores}</b>
              </span>
              <span className={styles.total}>
                Total <b>{somar(emDestaque)}</b>
              </span>
            </div>
          ) : null}
        </div>
        <div className="visually-hidden">
          <table>
            <caption>{titulo}</caption>
            <thead>
              <tr>
                <th scope="col">{porSemana ? 'Semana' : 'Dia'}</th>
                <th scope="col">Visitantes</th>
                <th scope="col">Entregadores</th>
              </tr>
            </thead>
            <tbody>
              {barras.map((barra) => (
                <tr key={barra.inicio}>
                  <th scope="row">{porSemana ? nomear(barra) : formatarData(barra.inicio)}</th>
                  <td>{barra.visitantes}</td>
                  <td>{barra.entregadores}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Cartao>
  );
}
