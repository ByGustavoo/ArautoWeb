export const DURACAO_DA_CONTAGEM_MS = 1200;

const QUADROS_DA_CONTAGEM = 72;

export function quadrosDaContagem(de: number, ate: number): number[] {
  const ultimo = QUADROS_DA_CONTAGEM - 1;
  return Array.from({ length: QUADROS_DA_CONTAGEM }, (_, quadro) =>
    Math.round(ate - (ate - de) * (1 - quadro / ultimo) ** 2),
  );
}
