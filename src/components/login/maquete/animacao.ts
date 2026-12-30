import type { VisitaDaMaquete } from '@/mocks/visitasDaMaquete';
import { projetar } from './geometria';
import {
  DURACAO_DA_VISITA,
  FIM_DO_TRAJETO_NA_RUA,
  INICIO_DO_TRAJETO_NA_RUA,
  MOMENTOS,
  aberturaDaCancela,
  camadaDoVeiculo,
  irEVoltar,
  opacidadeNaRua,
  progresso,
  suavizar,
} from './roteiro';
import type { CamadaDoVeiculo } from './roteiro';
import { criarPercurso, desenharCancela, desenharVeiculo } from './veiculos';
import type { ModeloDeVeiculo, Pose } from './veiculos';

const ESPACO_SVG = 'http://www.w3.org/2000/svg';
const X_DA_VAGA = 15.25;
const X_DO_CORREDOR = 16.75;
const INTERVALO_DAS_JANELAS = 0.48;

type Camada = CamadaDoVeiculo | 'cancela' | 'lazer';

export interface AnimacaoDaMaquete {
  desenhar: (tempo: number) => void;
}

export function animarMaquete(svg: SVGSVGElement, visitas: VisitaDaMaquete[]): AnimacaoDaMaquete {
  const camada = (nome: Camada) => {
    const grupo = svg.querySelector<SVGGElement>(`[data-camada="${nome}"]`);
    if (!grupo) throw new Error(`Camada "${nome}" não encontrada na maquete.`);
    grupo.replaceChildren();
    return grupo;
  };
  const cancela = camada('cancela');
  const lazer = camada('lazer');
  const camadasDosVeiculos: Record<CamadaDoVeiculo, SVGGElement> = {
    'rua-interna': camada('rua-interna'),
    passagem: camada('passagem'),
    estacionamento: camada('estacionamento'),
    'rua-externa': camada('rua-externa'),
  };
  const { 'rua-interna': ruaInterna, estacionamento, 'rua-externa': ruaExterna } = camadasDosVeiculos;
  const profundidades = new WeakMap<Element, number>();

  const novoGrupo = (pai: SVGGElement) => {
    const grupo = document.createElementNS(ESPACO_SVG, 'g');
    pai.append(grupo);
    return grupo;
  };

  const ordenarEstacionamento = () => {
    const ordenados = [...estacionamento.children].sort(
      (a, b) => (profundidades.get(a) ?? 0) - (profundidades.get(b) ?? 0),
    );
    if (ordenados.some((veiculo, indice) => estacionamento.children[indice] !== veiculo)) {
      estacionamento.append(...ordenados);
    }
  };

  const criarVeiculo = (modelo: ModeloDeVeiculo) => {
    const grupo = novoGrupo(ruaInterna);
    grupo.style.opacity = '0';
    let ultimo = '';
    return (pose: Pose, farol: boolean) => {
      const destino = camadasDosVeiculos[camadaDoVeiculo(pose.x, pose.y)];
      const opacidade = destino === ruaExterna ? opacidadeNaRua(pose.y) : 1;
      const assinatura = [pose.x.toFixed(3), pose.y.toFixed(3), pose.angulo.toFixed(3), farol].join();
      if (assinatura === ultimo) return;
      ultimo = assinatura;
      grupo.style.opacity = opacidade.toFixed(3);
      if (opacidade === 0) return;
      if (grupo.parentNode !== destino) destino.append(grupo);
      grupo.innerHTML = desenharVeiculo(modelo, pose, farol && destino !== estacionamento);
      profundidades.set(grupo, pose.x + pose.y);
      if (destino === estacionamento) ordenarEstacionamento();
    };
  };

  const criarPessoa = (roupa: string, cabelo: string, pai: SVGGElement) => {
    const grupo = novoGrupo(pai);
    grupo.innerHTML =
      '<ellipse cx="3" rx="6" ry="2.8" fill="var(--maquete-sombra)"/>' +
      '<path d="M-1.5 -6V-.5" stroke="#2a3563" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M1.5 -6V-.5" stroke="#2a3563" stroke-width="2.6" stroke-linecap="round"/>' +
      `<rect x="-4" y="-15" width="8" height="10.5" rx="3.6" fill="${roupa}"/>` +
      '<circle cy="-18" r="3.5" fill="#e8b591"/>' +
      `<path d="M-3.7 -18a3.7 3.7 0 0 1 7.4 0q-3.7 -2.2 -7.4 0z" fill="${cabelo}"/>`;
    const [esquerda, direita] = grupo.querySelectorAll('[stroke]');
    return (x: number, y: number, tempo: number, andando = true) => {
      const [px, py] = projetar(x, y);
      const passada = andando ? Math.sin(tempo * 10) * 22 : 0;
      grupo.setAttribute('transform', `translate(${px.toFixed(1)} ${(py - Math.abs(passada) * 0.05).toFixed(1)})`);
      esquerda?.setAttribute('transform', `rotate(${passada.toFixed(0)} -1.5 -6)`);
      direita?.setAttribute('transform', `rotate(${(-passada).toFixed(0)} 1.5 -6)`);
    };
  };

  const chegada = criarPercurso(`M21.4 ${INICIO_DO_TRAJETO_NA_RUA}L21.4 10.1Q21.4 11.5 20.2 11.5`);
  const convidados = visitas.map(({ veiculo, vaga }) => ({
    vaga,
    mover: criarVeiculo(veiculo),
    entrada: criarPercurso(
      `M20.2 11.5L17.95 11.5Q${X_DO_CORREDOR} 11.5 ${X_DO_CORREDOR} 12.7L${X_DO_CORREDOR} ${vaga - 1.05}Q${X_DO_CORREDOR} ${vaga} 15.7 ${vaga}L${X_DA_VAGA} ${vaga}`,
    ),
    manobra: criarPercurso(
      `M${X_DA_VAGA} ${vaga}L15.7 ${vaga}Q${X_DO_CORREDOR} ${vaga} ${X_DO_CORREDOR} ${vaga + 1.05}`,
    ),
    saida: criarPercurso(
      `M${X_DO_CORREDOR} ${vaga + 1.05}L${X_DO_CORREDOR} 13.7Q${X_DO_CORREDOR} 12.5 17.95 12.5L20.9 12.5Q22.6 12.5 22.6 10.8L22.6 ${INICIO_DO_TRAJETO_NA_RUA}`,
    ),
  }));

  const estacionados: [string, number, number, number][] = [
    ['#f4f6fc', 18.2, 14.75, 0],
    ['#7c8fd6', 18.2, 16.1, 0],
    ['#f4f6fc', 18.2, 18.75, 0],
    ['#3c9a86', X_DA_VAGA, 18.75, Math.PI],
  ];
  estacionados.forEach(([cor, x, y, angulo]) => criarVeiculo({ cor })({ x, y, angulo }, false));

  const subindoARua = criarVeiculo({ cor: '#f4f6fc' });
  const descendoARua = criarVeiculo({ cor: '#5b6fb5' });
  const naCalcadaDoFundo = criarPessoa('#f0787b', '#3b2a24', ruaInterna);
  const naCalcadaDaFrente = criarPessoa('#2b4ee6', '#2a2320', ruaInterna);
  const tenistas = [criarPessoa('#ffffff', '#3b2a24', lazer), criarPessoa('#2b4ee6', '#6b4028', lazer)];
  criarPessoa('#ef5a5f', '#2a2320', lazer)(6.6, 18.4, 0, false);
  const bola = document.createElementNS(ESPACO_SVG, 'circle');
  bola.setAttribute('r', '2.6');
  bola.setAttribute('fill', '#f7ff8a');
  lazer.append(bola);

  const janelas = [...svg.querySelectorAll('.janela')];
  let ultimaTroca = 0;
  const alternarJanelas = (tempo: number) => {
    if (tempo - ultimaTroca < INTERVALO_DAS_JANELAS) return;
    ultimaTroca = tempo;
    const acesas = janelas.filter((janela) => janela.classList.contains('acesa')).length / janelas.length;
    for (let vez = 0; vez < 2; vez += 1) {
      const sorteada = janelas[Math.floor(Math.random() * janelas.length)];
      sorteada?.classList.toggle('acesa', Math.random() > acesas + 0.1);
    }
  };

  let ultimaAbertura = -1;
  const moverCancela = (instante: number) => {
    const abertura = aberturaDaCancela(instante);
    if (abertura === ultimaAbertura) return;
    ultimaAbertura = abertura;
    cancela.innerHTML = desenharCancela(abertura);
  };

  const moverConvidados = (instante: number, ciclo: number) => {
    convidados.forEach(({ vaga, mover, entrada, manobra, saida }, indice) => {
      const parado: Pose = { x: X_DA_VAGA, y: vaga, angulo: Math.PI };
      const distancia = (indice - (ciclo % convidados.length) + convidados.length) % convidados.length;
      if (distancia === 0) {
        const freando = 1 - (1 - progresso(0, MOMENTOS.chegouAoPortao, instante)) ** 2;
        if (instante < MOMENTOS.entra) mover(chegada(freando), true);
        else mover(entrada(suavizar(MOMENTOS.entra, MOMENTOS.estacionou, instante)), true);
      } else if (distancia === 1 && instante >= 12.7) {
        if (instante < 14) mover(manobra(suavizar(12.7, 13.9, instante), true), false);
        else mover(saida(progresso(14, 17.8, instante) ** 1.5), true);
      } else {
        mover(parado, false);
      }
    });
  };

  const moverTransito = (instante: number) => {
    const percurso = FIM_DO_TRAJETO_NA_RUA - INICIO_DO_TRAJETO_NA_RUA;
    const subida = progresso(3.2, 8, instante);
    const descida = progresso(9.5, 13.9, instante);
    subindoARua({ x: 22.6, y: FIM_DO_TRAJETO_NA_RUA - percurso * subida, angulo: -Math.PI / 2 }, true);
    descendoARua({ x: 21.4, y: INICIO_DO_TRAJETO_NA_RUA + percurso * descida, angulo: Math.PI / 2 }, true);
  };

  const moverPessoas = (tempo: number) => {
    naCalcadaDoFundo(irEVoltar(tempo + 6, 0.6, 14.4, 22), 10.62, tempo);
    naCalcadaDaFrente(irEVoltar(tempo + 25, 1.5, 13.6, 27), 13.32, tempo);

    const jogada = (tempo % 2.4) / 2.4;
    const indo = jogada < 0.5;
    const parte = indo ? jogada * 2 : jogada * 2 - 1;
    const desvio = 0.35 * Math.sin(tempo * 0.8);
    tenistas[0]?.(8.75, 17.8 + desvio, tempo, jogada > 0.7 || jogada < 0.1);
    tenistas[1]?.(12.55, 17.8 - desvio, tempo, jogada > 0.2 && jogada < 0.6);
    const [bx, by] = projetar(
      indo ? 8.9 + 3.5 * parte : 12.4 - 3.5 * parte,
      17.8 + (indo ? 1 : -1) * desvio * (1 - 2 * parte),
      0.45 + 0.9 * Math.sin(Math.PI * parte),
    );
    bola.setAttribute('cx', bx.toFixed(1));
    bola.setAttribute('cy', by.toFixed(1));
  };

  return {
    desenhar: (tempo) => {
      const instante = tempo % DURACAO_DA_VISITA;
      moverConvidados(instante, Math.floor(tempo / DURACAO_DA_VISITA));
      moverTransito(instante);
      moverCancela(instante);
      moverPessoas(tempo);
      alternarJanelas(tempo);
    },
  };
}
