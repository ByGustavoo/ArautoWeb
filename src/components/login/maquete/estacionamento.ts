import type { Pose } from './corpo';
import { INICIO_DO_TRAJETO_NA_RUA } from './roteiro';

export const X_DA_VAGA = 14.85;
export const LARGURA_DO_VEICULO = 0.42;

const X_DO_CORREDOR = 16.425;
const INICIO_DA_CURVA = 1.1;
const FIM_DA_CURVA = 15.525;
const RECUO_DA_MANOBRA = 1.05;

export const VEICULOS_FIXOS: { cor: string; pose: Pose }[] = [
  { cor: '#f4f6fc', pose: { x: 18.2, y: 14.75, angulo: 0 } },
  { cor: '#7c8fd6', pose: { x: 18.2, y: 16.1, angulo: 0 } },
  { cor: '#f4f6fc', pose: { x: 18.2, y: 18.75, angulo: 0 } },
  { cor: '#3c9a86', pose: { x: X_DA_VAGA, y: 18.75, angulo: Math.PI } },
];

export function meioComprimento(furgao = false): number {
  return furgao ? 1.02 : 0.9;
}

export function tracadosDaVaga(vaga: number) {
  const fimDaManobra = vaga + RECUO_DA_MANOBRA;
  return {
    entrada: `M20.2 11.5L17.95 11.5Q${X_DO_CORREDOR} 11.5 ${X_DO_CORREDOR} 12.7L${X_DO_CORREDOR} ${vaga - INICIO_DA_CURVA}Q${X_DO_CORREDOR} ${vaga} ${FIM_DA_CURVA} ${vaga}L${X_DA_VAGA} ${vaga}`,
    manobra: `M${X_DA_VAGA} ${vaga}L${FIM_DA_CURVA} ${vaga}Q${X_DO_CORREDOR} ${vaga} ${X_DO_CORREDOR} ${fimDaManobra}`,
    saida: `M${X_DO_CORREDOR} ${fimDaManobra}L${X_DO_CORREDOR} 13.45Q${X_DO_CORREDOR} 12.5 17.95 12.5L20.9 12.5Q22.6 12.5 22.6 10.8L22.6 ${INICIO_DO_TRAJETO_NA_RUA}`,
  };
}
