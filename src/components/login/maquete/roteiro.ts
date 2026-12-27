export const DURACAO_DA_VISITA = 16.5;

export const MOMENTOS = {
  chegouAoPortao: 2.6,
  avisoDoPortao: 2.4,
  avisoDaUnidade: 3.1,
  liberada: 5.4,
  cancelaSobe: 6.1,
  entra: 6.8,
  avisosSomem: 6.8,
  estacionou: 10.7,
} as const;

const FIM_DA_RUA = 20;
const MEIO_CARRO = 1.05;
const TRECHO_DE_SUMICO = 2.6;

export const INICIO_DO_TRAJETO_NA_RUA = MEIO_CARRO;
export const FIM_DO_TRAJETO_NA_RUA = FIM_DA_RUA - MEIO_CARRO;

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
  const naEntrada = suavizar(MOMENTOS.cancelaSobe, 6.7, instante) * (1 - suavizar(8.7, 9.4, instante));
  const naSaida = suavizar(12.7, 13.4, instante) * (1 - suavizar(15, 15.6, instante));
  return Math.max(naEntrada, naSaida);
}

export interface SituacaoDaVisita {
  indice: number;
  portaoVisivel: boolean;
  unidadeVisivel: boolean;
  liberada: boolean;
}

export function situacaoDaVisita(tempo: number, totalDeVisitas: number): SituacaoDaVisita {
  const instante = tempo % DURACAO_DA_VISITA;
  const antesDeEntrar = instante < MOMENTOS.avisosSomem;
  return {
    indice: Math.floor(tempo / DURACAO_DA_VISITA) % totalDeVisitas,
    portaoVisivel: antesDeEntrar && instante >= MOMENTOS.avisoDoPortao,
    unidadeVisivel: antesDeEntrar && instante >= MOMENTOS.avisoDaUnidade,
    liberada: instante >= MOMENTOS.liberada,
  };
}

export function irEVoltar(tempo: number, de: number, ate: number, duracao: number): number {
  const parte = (tempo % (2 * duracao)) / duracao;
  return parte < 1 ? de + (ate - de) * parte : ate + (de - ate) * (parte - 1);
}
