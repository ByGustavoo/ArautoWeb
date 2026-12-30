import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, DoorOpen, Package, Phone, ShieldCheck, ShieldX, ShoppingBag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMaqueteQueAcompanhaMouse } from '@/hooks/useMaqueteQueAcompanhaMouse';
import { ENTREGAS_DA_MAQUETE, VISITAS_DA_MAQUETE } from '@/mocks/visitasDaMaquete';
import { useTema } from '@/providers/ProvedorTema';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { CeuDaMaquete } from './CeuDaMaquete';
import { animarMaquete } from './maquete/animacao';
import type { AnimacaoDaMaquete } from './maquete/animacao';
import { AREA_VISIVEL, DESENHO_DA_MAQUETE } from './maquete/cenario';
import { projetar } from './maquete/geometria';
import { VAGA_DA_ENTREGA, situacaoDaVisita } from './maquete/roteiro';
import type { RespostaDoLogin, SituacaoDaVisita } from './maquete/roteiro';
import styles from './MaqueteCondominio.module.css';

const INSTANTE_PARADO = 7.4;
const PASSO_MAXIMO_S = 0.1;
const DURACAO_DA_MONTAGEM = 2.1;
const LUZES_TODAS_ACESAS_MS = 3000;
const MARGEM = 24;
const RESPIRO_DA_LINHA = 48;
const DESENHO = { __html: DESENHO_DA_MAQUETE };

interface Ancora {
  x: number;
  y: number;
}

const POSICAO_DO_AVISO: Record<string, Ancora> = {
  A: { x: -300, y: -60 },
  B: { x: 175, y: -205 },
  C: { x: 90, y: -60 },
};

const situacaoEm = (tempo: number) => situacaoDaVisita(tempo, VISITAS_DA_MAQUETE.length, ENTREGAS_DA_MAQUETE.length);

const mesmaSituacao = (a: SituacaoDaVisita, b: SituacaoDaVisita) =>
  a.indice === b.indice &&
  a.portaoVisivel === b.portaoVisivel &&
  a.unidadeVisivel === b.unidadeVisivel &&
  a.unidadeLiberada === b.unidadeLiberada &&
  a.portaoLiberado === b.portaoLiberado &&
  a.entrega === b.entrega &&
  a.entregaVisivel === b.entregaVisivel &&
  a.entregaFeita === b.entregaFeita;

interface AvisoProps {
  titulo: string;
  visivel: boolean;
  liberada: boolean;
  espera: { icone: LucideIcon; texto: string; classe?: string };
  resposta: { icone: LucideIcon; texto: string };
}

function ConteudoDoAviso({ titulo, visivel, liberada, espera, resposta }: AvisoProps) {
  const IconeDaEspera = espera.icone;
  const IconeDaResposta = resposta.icone;
  return (
    <div className={juntarClasses(styles.cartao, visivel && styles.visivel, liberada && styles.liberada)}>
      <span className={juntarClasses(styles.icone, espera.classe)}>
        <IconeDaEspera className={styles.espera} size={20} strokeWidth={2} />
        <IconeDaResposta className={styles.resposta} size={20} strokeWidth={2} />
      </span>
      <span className={styles.texto}>
        <strong className={styles.titulo}>{titulo}</strong>
        <span className={styles.detalhes}>
          <span className={styles.espera}>{espera.texto}</span>
          <span className={styles.resposta}>{resposta.texto}</span>
        </span>
      </span>
    </div>
  );
}

export interface RespostaNoPortao {
  tipo: RespostaDoLogin;
  detalhe: string;
}

function AvisoDaResposta({ resposta }: { resposta: RespostaNoPortao | null }) {
  const [ultima, setUltima] = useState(resposta);
  if (resposta && resposta !== ultima) setUltima(resposta);
  const recusada = ultima?.tipo === 'recusada';
  const Icone = recusada ? ShieldX : ShieldCheck;
  return (
    <div
      className={juntarClasses(
        styles.cartao,
        styles.imediato,
        recusada ? styles.recusa : styles.aceite,
        resposta && styles.visivel,
      )}
    >
      <span className={styles.icone}>
        <Icone size={20} strokeWidth={2} />
      </span>
      <span className={styles.texto}>
        <strong className={styles.titulo}>{recusada ? 'Entrada não liberada' : 'Entrada liberada'}</strong>
        <span className={styles.detalhes}>{ultima?.detalhe}</span>
      </span>
    </div>
  );
}

function posicionarLigacao(grupo: SVGGElement | null, ancora: Ancora, tracado: string) {
  grupo?.querySelector('path')?.setAttribute('d', tracado);
  grupo?.querySelectorAll('circle').forEach((circulo) => {
    circulo.setAttribute('cx', String(ancora.x));
    circulo.setAttribute('cy', String(ancora.y));
  });
}

interface MaqueteCondominioProps {
  className?: string;
  resposta: RespostaNoPortao | null;
}

export function MaqueteCondominio({ className, resposta }: MaqueteCondominioProps) {
  const { tema } = useTema();
  const temaDasLuzes = useRef(tema);
  const [montando, setMontando] = useState(true);
  const [situacao, setSituacao] = useState<SituacaoDaVisita>(() => situacaoEm(0));
  const quadro = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const animada = useRef<AnimacaoDaMaquete | null>(null);
  const maquete = useRef<SVGSVGElement>(null);
  const avisoDoPortao = useRef<HTMLDivElement>(null);
  const avisoDaUnidade = useRef<HTMLDivElement>(null);
  const avisoDaResposta = useRef<HTMLDivElement>(null);
  const avisoDaEntrega = useRef<HTMLDivElement>(null);
  const ligacaoDoPortao = useRef<SVGGElement>(null);
  const ligacaoDaUnidade = useRef<SVGGElement>(null);
  const ligacaoDaEntrega = useRef<SVGGElement>(null);
  const apontada = useMaqueteQueAcompanhaMouse(quadro);
  const respondendo = resposta !== null;
  const tipoDaResposta = resposta?.tipo ?? null;
  const visita = VISITAS_DA_MAQUETE[situacao.indice];
  const entrega = ENTREGAS_DA_MAQUETE[situacao.entrega];
  const nomeDaUnidade = visita ? formatarUnidade(visita.unidade) : '';

  useEffect(() => {
    const svg = maquete.current;
    if (!svg) return;
    const animacao = animarMaquete(svg, VISITAS_DA_MAQUETE, ENTREGAS_DA_MAQUETE, temaDasLuzes.current === 'dark');
    animada.current = animacao;
    const atualizar = (tempo: number) => {
      animacao.desenhar(tempo);
      const proxima = situacaoEm(tempo);
      setSituacao((atual) => (mesmaSituacao(atual, proxima) ? atual : proxima));
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      atualizar(INSTANTE_PARADO);
      return;
    }

    let anterior = performance.now();
    let decorrido = -DURACAO_DA_MONTAGEM;
    let pedido = 0;
    const avancar = () => {
      const agora = performance.now();
      decorrido += Math.min((agora - anterior) / 1000, PASSO_MAXIMO_S);
      anterior = agora;
      if (svg.clientWidth > 0) atualizar(Math.max(0, decorrido));
      pedido = requestAnimationFrame(avancar);
    };
    avancar();
    return () => cancelAnimationFrame(pedido);
  }, []);

  useEffect(() => {
    const espera = window.setTimeout(() => setMontando(false), LUZES_TODAS_ACESAS_MS);
    return () => window.clearTimeout(espera);
  }, []);

  useEffect(() => {
    if (temaDasLuzes.current === tema) return;
    temaDasLuzes.current = tema;
    return animada.current?.trocarLuzes(tema === 'dark');
  }, [tema]);

  useEffect(() => animada.current?.responder(tipoDaResposta), [tipoDaResposta]);

  const posicionarAvisos = useCallback(() => {
    const svg = maquete.current;
    const area = quadro.current;
    const plano = palco.current;
    const portao = avisoDoPortao.current;
    const unidade = avisoDaUnidade.current;
    const daResposta = avisoDaResposta.current;
    const daEntrega = avisoDaEntrega.current;
    const janela = svg?.querySelector<SVGPathElement>(`[data-unidade="${nomeDaUnidade}"]`);
    if (!area || !plano || !portao || !unidade || !daResposta || !daEntrega || !janela || !visita) return;

    plano.style.transform = 'none';
    const matriz = svg?.getScreenCTM();
    plano.style.transform = '';
    if (!matriz) return;

    const limites = area.getBoundingClientRect();
    const naTela = (x: number, y: number): Ancora => ({
      x: matriz.a * x + matriz.e - limites.x,
      y: matriz.d * y + matriz.f - limites.y,
    });
    const caber = (x: number, largura: number) =>
      Math.max(MARGEM, Math.min(limites.width - largura - MARGEM, x));

    const noPortao = naTela(...projetar(20.6, 11.5, 0.9));
    const topoDoPortao = noPortao.y + 92;
    [portao, daResposta].forEach((aviso) => {
      aviso.style.transform = `translate(${caber(noPortao.x - 10, aviso.offsetWidth)}px, ${topoDoPortao}px)`;
    });
    posicionarLigacao(ligacaoDoPortao.current, noPortao, `M${noPortao.x} ${noPortao.y}V${topoDoPortao}`);

    const naMoto = naTela(...projetar(VAGA_DA_ENTREGA.x, VAGA_DA_ENTREGA.y - 0.5, 0.95));
    const xDaEntrega = caber(naMoto.x + 118 * (matriz.a / 0.678), daEntrega.offsetWidth);
    const yDaEntrega = Math.max(MARGEM, naMoto.y - 168 * (matriz.a / 0.678));
    const meioDaEntrega = yDaEntrega + daEntrega.offsetHeight / 2;
    daEntrega.dataset.lado = 'esquerda';
    daEntrega.style.transform = `translate(${xDaEntrega}px, ${yDaEntrega}px)`;
    posicionarLigacao(
      ligacaoDaEntrega.current,
      naMoto,
      `M${naMoto.x} ${naMoto.y}V${meioDaEntrega + 10}Q${naMoto.x} ${meioDaEntrega} ${naMoto.x + 10} ${meioDaEntrega}H${xDaEntrega}`,
    );

    const caixa = janela.getBBox();
    const naJanela = naTela(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    const desvio = POSICAO_DO_AVISO[visita.unidade.bloco] ?? { x: 90, y: -60 };
    const escala = matriz.a / 0.678;
    const afastado = naJanela.x + desvio.x * escala;
    const limite = naJanela.x - unidade.offsetWidth - RESPIRO_DA_LINHA;
    const x = caber(desvio.x < 0 ? Math.min(afastado, limite) : afastado, unidade.offsetWidth);
    const y = Math.max(MARGEM, naJanela.y + desvio.y * escala);
    const meio = y + unidade.offsetHeight / 2;
    const paraDireita = x > naJanela.x;
    const curva = Math.min(10, Math.abs(naJanela.y - meio));
    unidade.dataset.lado = paraDireita ? 'esquerda' : 'direita';
    unidade.style.transform = `translate(${x}px, ${y}px)`;
    posicionarLigacao(
      ligacaoDaUnidade.current,
      naJanela,
      `M${naJanela.x} ${naJanela.y}V${meio + curva}Q${naJanela.x} ${meio} ${naJanela.x + (paraDireita ? 10 : -10)} ${meio}H${
        paraDireita ? x : x + unidade.offsetWidth
      }`,
    );
  }, [visita, nomeDaUnidade]);

  useLayoutEffect(posicionarAvisos, [posicionarAvisos, situacao, resposta]);

  useEffect(() => {
    const area = quadro.current;
    if (!area) return;
    const observador = new ResizeObserver(posicionarAvisos);
    observador.observe(area);
    document.fonts.ready.then(posicionarAvisos);
    return () => observador.disconnect();
  }, [posicionarAvisos]);

  useEffect(() => {
    if (!situacao.unidadeVisivel) return;
    const janela = maquete.current?.querySelector(`[data-unidade="${nomeDaUnidade}"]`);
    janela?.classList.add('chamada');
    return () => janela?.classList.remove('chamada');
  }, [situacao.unidadeVisivel, nomeDaUnidade]);

  if (!visita || !entrega) return null;

  return (
    <div ref={quadro} className={juntarClasses(styles.quadro, className)} aria-hidden="true">
      <CeuDaMaquete />
      <div ref={palco} className={styles.palco}>
        <svg
          ref={maquete}
          className={juntarClasses(styles.maquete, montando && styles.montando)}
          viewBox={AREA_VISIVEL}
          focusable="false"
          dangerouslySetInnerHTML={DESENHO}
        />
        <svg className={styles.ligacoes} focusable="false">
          <g
            ref={ligacaoDoPortao}
            className={juntarClasses(styles.ligacao, (situacao.portaoVisivel || respondendo) && styles.visivel)}
          >
            <path pathLength={1} />
            <circle className={styles.onda} r="5.5" />
            <circle className={styles.ponto} r="5.5" />
          </g>
          <g
            ref={ligacaoDaUnidade}
            className={juntarClasses(styles.ligacao, situacao.unidadeVisivel && !respondendo && styles.visivel)}
          >
            <path pathLength={1} />
            <circle className={styles.onda} r="5.5" />
            <circle className={styles.ponto} r="5.5" />
          </g>
          <g
            ref={ligacaoDaEntrega}
            className={juntarClasses(styles.ligacao, situacao.entregaVisivel && !respondendo && styles.visivel)}
          >
            <path pathLength={1} />
            <circle className={styles.onda} r="5.5" />
            <circle className={styles.ponto} r="5.5" />
          </g>
        </svg>
        <div ref={avisoDoPortao} className={styles.aviso} data-lado="topo">
          <ConteudoDoAviso
            titulo={visita.nome}
            visivel={situacao.portaoVisivel && !respondendo}
            liberada={situacao.portaoLiberado}
            espera={{ icone: DoorOpen, texto: 'Conferindo no portão' }}
            resposta={{ icone: ShieldCheck, texto: 'Entrada liberada' }}
          />
        </div>
        <div ref={avisoDaUnidade} className={styles.aviso}>
          <ConteudoDoAviso
            titulo={nomeDaUnidade}
            visivel={situacao.unidadeVisivel && !respondendo}
            liberada={situacao.unidadeLiberada}
            espera={{ icone: Phone, texto: `Chamando ${visita.morador}`, classe: styles.chamando }}
            resposta={{ icone: Check, texto: `${visita.morador} liberou` }}
          />
        </div>
        <div ref={avisoDaEntrega} className={styles.aviso}>
          <ConteudoDoAviso
            titulo={`${entrega.oQueE} para ${formatarUnidade(entrega.unidade)}`}
            visivel={situacao.entregaVisivel && !respondendo}
            liberada={situacao.entregaFeita}
            espera={{
              icone: entrega.cores.levaNasCostas ? ShoppingBag : Package,
              texto: entrega.espera,
              classe: styles.chamando,
            }}
            resposta={{ icone: Check, texto: entrega.resposta }}
          />
        </div>
        <div ref={avisoDaResposta} className={styles.aviso} data-lado="topo">
          <AvisoDaResposta resposta={resposta} />
        </div>
      </div>
      <span
        className={juntarClasses(styles.etiqueta, apontada.visivel && styles.vista)}
        style={{ left: apontada.x, top: apontada.y }}
      >
        {apontada.unidade}
      </span>
    </div>
  );
}
