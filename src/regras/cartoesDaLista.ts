export interface TamanhoDaArea {
  largura: number;
  altura: number;
}

export type ColunasDoCartao = 1 | 2 | 3 | 4;

export interface FormatoDoCartao {
  colunas: ColunasDoCartao;
  folgado: boolean;
}

const MARGENS_DA_LISTA_PX = 24;
const ESPACO_ENTRE_CARTOES_PX = 16;
const HORA_EM_CIMA_PX = 40;
const LARGURA_COM_HORA_AO_LADO_PX = 644;
const LARGURA_PARA_TRES_COLUNAS_PX = 690;
const LARGURA_PARA_QUATRO_COLUNAS_PX = 860;

const ALTURA_MINIMA: Record<ColunasDoCartao, number> = { 1: 420, 2: 200, 3: 130, 4: 130 };
const ALTURA_COM_FOLGA_PX = 250;

export function escolherFormatoDoCartao(
  { largura, altura }: TamanhoDaArea,
  registros: number,
  horas: number,
): FormatoDoCartao | null {
  if (registros === 0) return null;
  const horasEmCima = largura < LARGURA_COM_HORA_AO_LADO_PX ? horas * HORA_EM_CIMA_PX : 0;
  const alturaDoCartao = (altura - MARGENS_DA_LISTA_PX - horasEmCima) / registros - ESPACO_ENTRE_CARTOES_PX;
  const cabe = (colunas: ColunasDoCartao) => alturaDoCartao >= ALTURA_MINIMA[colunas];
  const folgado = alturaDoCartao >= ALTURA_COM_FOLGA_PX;
  if (cabe(1)) return { colunas: 1, folgado };
  if (cabe(2)) return { colunas: 2, folgado };
  if (cabe(4) && largura >= LARGURA_PARA_QUATRO_COLUNAS_PX) return { colunas: 4, folgado };
  if (cabe(3) && largura >= LARGURA_PARA_TRES_COLUNAS_PX) return { colunas: 3, folgado };
  return null;
}
