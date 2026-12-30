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
  motoChega: 10.4,
  avisoDaEncomenda: 12.3,
  motoPara: 12.6,
  motoSai: 16.2,
  encomendaSome: 16.3,
} as const;

const FIM_DA_RUA = 20;
const MEIO_CARRO = 1.05;
const TRECHO_DE_SUMICO = 2.6;
const X_DO_MURO = 19.2;

export const X_DA_CANCELA = 18.85;
export const Y_DA_MOTO_PARADA = 9.65;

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

export function posicaoDaMoto(instante: number): number {
  const chegada = 1 - (1 - progresso(MOMENTOS.motoChega, MOMENTOS.motoPara, instante)) ** 2;
  const partida = progresso(MOMENTOS.motoSai, DURACAO_DA_VISITA, instante) ** 2;
  return (
    INICIO_DO_TRAJETO_NA_RUA +
    (Y_DA_MOTO_PARADA - INICIO_DO_TRAJETO_NA_RUA) * chegada +
    (FIM_DO_TRAJETO_NA_RUA - Y_DA_MOTO_PARADA) * partida
  );
}

export function posicaoDoCiclista(tempo: number): number {
  const percurso = FIM_DO_TRAJETO_NA_RUA - INICIO_DO_TRAJETO_NA_RUA;
  return FIM_DO_TRAJETO_NA_RUA - percurso * progresso(1, 13, (tempo + 3) % 20);
}

export interface SituacaoDaVisita {
  indice: number;
  portaoVisivel: boolean;
  unidadeVisivel: boolean;
  unidadeLiberada: boolean;
  portaoLiberado: boolean;
  encomendaVisivel: boolean;
}

export function situacaoDaVisita(tempo: number, totalDeVisitas: number): SituacaoDaVisita {
  const instante = tempo % DURACAO_DA_VISITA;
  const antesDeEntrar = instante < MOMENTOS.avisosSomem;
  return {
    indice: Math.floor(tempo / DURACAO_DA_VISITA) % totalDeVisitas,
    portaoVisivel: antesDeEntrar && instante >= MOMENTOS.avisoDoPortao,
    unidadeVisivel: antesDeEntrar && instante >= MOMENTOS.avisoDaUnidade,
    unidadeLiberada: instante >= MOMENTOS.unidadeLibera,
    portaoLiberado: instante >= MOMENTOS.portaoLibera,
    encomendaVisivel: instante >= MOMENTOS.avisoDaEncomenda && instante < MOMENTOS.encomendaSome,
  };
}

export function irEVoltar(tempo: number, de: number, ate: number, duracao: number): number {
  const parte = (tempo % (2 * duracao)) / duracao;
  return parte < 1 ? de + (ate - de) * parte : ate + (de - ate) * (parte - 1);
}
