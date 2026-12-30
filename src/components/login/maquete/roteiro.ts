export const DURACAO_DA_VISITA = 18;

export const MOMENTOS = {
  chegouAoPortao: 2.6,
  avisoDoPortao: 2.4,
  avisoDaUnidade: 3.1,
  unidadeLibera: 5.4,
  portaoLibera: 6.9,
  cancelaSobe: 7.6,
  entra: 8.3,
  avisosSomem: 8.3,
  estacionou: 12.2,
  motoChega: 7.2,
  motoPara: 9.4,
  avisoDaEntrega: 9.6,
  entregadorDesce: 9.7,
  entregadorChega: 11.1,
  entregadorVolta: 11.7,
  entregadorSobe: 12.8,
  motoSai: 13.1,
  avisoDaEntregaSome: 12.9,
  motoSome: 15.6,
  pacoteSome: 17,
} as const;

const FIM_DA_RUA = 20;
const MEIO_CARRO = 1.05;
const TRECHO_DE_SUMICO = 2.6;
const X_DO_MURO = 19.2;

export const X_DA_CANCELA = 18.85;
export const VAGA_DA_ENTREGA = { x: 19.98, y: 8.95 };
export const CAMINHO_ATE_A_PORTARIA = [
  [19.62, 9.2],
  [19.5, 10.5],
  [17.7, 10.58],
] as const;

export const INICIO_DO_TRAJETO_NA_RUA = MEIO_CARRO;
export const FIM_DO_TRAJETO_NA_RUA = FIM_DA_RUA - MEIO_CARRO;

export type CamadaDoVeiculo = 'rua-interna' | 'passagem' | 'estacionamento' | 'rua-externa';

export function camadaDoVeiculo(x: number, y: number): CamadaDoVeiculo {
  if (x > X_DO_MURO) return 'rua-externa';
  if (y > 13.3 && x > 14) return 'estacionamento';
  return x + MEIO_CARRO > X_DA_CANCELA ? 'passagem' : 'rua-interna';
}

export function progresso(inicio: number, fim: number, instante: number): number {
  return Math.min(1, Math.max(0, (instante - inicio) / (fim - inicio)));
}

export function suavizar(inicio: number, fim: number, instante: number): number {
  const parte = progresso(inicio, fim, instante);
  return parte * parte * (3 - 2 * parte);
}

export function opacidadeNaRua(y: number): number {
  return Math.min(
    suavizar(INICIO_DO_TRAJETO_NA_RUA, INICIO_DO_TRAJETO_NA_RUA + TRECHO_DE_SUMICO, y),
    1 - suavizar(FIM_DO_TRAJETO_NA_RUA - TRECHO_DE_SUMICO, FIM_DO_TRAJETO_NA_RUA, y),
  );
}

export function aberturaDaCancela(instante: number): number {
  const naEntrada = suavizar(MOMENTOS.cancelaSobe, 8.2, instante) * (1 - suavizar(10.2, 10.9, instante));
  const naSaida = suavizar(14.2, 14.9, instante) * (1 - suavizar(16.5, 17.1, instante));
  return Math.max(naEntrada, naSaida);
}

export type RespostaDoLogin = 'recusada' | 'liberada';

export function aberturaPelaResposta(resposta: RespostaDoLogin, segundos: number): number {
  if (resposta === 'liberada') return suavizar(0, 0.42, segundos);
  return Math.abs(Math.sin(segundos * 16)) * 0.09 * (1 - progresso(0, 0.7, segundos));
}

export interface EtapaDaMoto {
  trecho: 'chegada' | 'partida';
  parte: number;
  comPiloto: boolean;
}

export function etapaDaMoto(instante: number): EtapaDaMoto | null {
  if (instante < MOMENTOS.motoChega || instante >= MOMENTOS.motoSome) return null;
  const comPiloto = instante < MOMENTOS.entregadorDesce || instante >= MOMENTOS.entregadorSobe;
  if (instante < MOMENTOS.motoSai) {
    const parte = 1 - (1 - progresso(MOMENTOS.motoChega, MOMENTOS.motoPara, instante)) ** 1.8;
    return { trecho: 'chegada', parte, comPiloto };
  }
  return { trecho: 'partida', parte: progresso(MOMENTOS.motoSai, MOMENTOS.motoSome, instante) ** 1.7, comPiloto };
}

export interface PassoDoEntregador {
  x: number;
  y: number;
  indo: boolean;
  andando: boolean;
}

function andarPeloCaminho(parte: number): { x: number; y: number } {
  const [saida, esquina, janela] = CAMINHO_ATE_A_PORTARIA;
  const primeiro = Math.hypot(esquina[0] - saida[0], esquina[1] - saida[1]);
  const segundo = Math.hypot(janela[0] - esquina[0], janela[1] - esquina[1]);
  const andado = parte * (primeiro + segundo);
  const [de, ate, fracao] =
    andado < primeiro ? [saida, esquina, andado / primeiro] : [esquina, janela, (andado - primeiro) / segundo];
  return { x: de[0] + (ate[0] - de[0]) * fracao, y: de[1] + (ate[1] - de[1]) * fracao };
}

export function passoDoEntregador(instante: number): PassoDoEntregador | null {
  if (instante < MOMENTOS.entregadorDesce || instante >= MOMENTOS.entregadorSobe) return null;
  const ida = progresso(MOMENTOS.entregadorDesce, MOMENTOS.entregadorChega, instante);
  const volta = progresso(MOMENTOS.entregadorVolta, MOMENTOS.entregadorSobe, instante);
  return {
    ...andarPeloCaminho(ida - volta),
    indo: volta === 0,
    andando: ida < 1 || volta > 0,
  };
}

export function pacoteNoBalcao(instante: number): boolean {
  return instante >= MOMENTOS.entregadorChega + 0.25 && instante < MOMENTOS.pacoteSome;
}

export function posicaoDoCiclista(instante: number): number {
  const percurso = FIM_DO_TRAJETO_NA_RUA - INICIO_DO_TRAJETO_NA_RUA;
  return FIM_DO_TRAJETO_NA_RUA - percurso * progresso(8.4, 15.6, instante);
}

export interface SituacaoDaVisita {
  indice: number;
  portaoVisivel: boolean;
  unidadeVisivel: boolean;
  unidadeLiberada: boolean;
  portaoLiberado: boolean;
  entrega: number;
  entregaVisivel: boolean;
  entregaFeita: boolean;
}

export function situacaoDaVisita(tempo: number, totalDeVisitas: number, totalDeEntregas: number): SituacaoDaVisita {
  const instante = tempo % DURACAO_DA_VISITA;
  const antesDeEntrar = instante < MOMENTOS.avisosSomem;
  return {
    indice: Math.floor(tempo / DURACAO_DA_VISITA) % totalDeVisitas,
    portaoVisivel: antesDeEntrar && instante >= MOMENTOS.avisoDoPortao,
    unidadeVisivel: antesDeEntrar && instante >= MOMENTOS.avisoDaUnidade,
    unidadeLiberada: instante >= MOMENTOS.unidadeLibera,
    portaoLiberado: instante >= MOMENTOS.portaoLibera,
    entrega: Math.floor(tempo / DURACAO_DA_VISITA) % totalDeEntregas,
    entregaVisivel: instante >= MOMENTOS.avisoDaEntrega && instante < MOMENTOS.avisoDaEntregaSome,
    entregaFeita: instante >= MOMENTOS.entregadorChega + 0.25,
  };
}

export function irEVoltar(tempo: number, de: number, ate: number, duracao: number): number {
  const parte = (tempo % (2 * duracao)) / duracao;
  return parte < 1 ? de + (ate - de) * parte : ate + (de - ate) * (parte - 1);
}
