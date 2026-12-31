import { SOBRA_DO_FUNDO } from './Cena';

interface FaixaProps {
  y?: number;
  ate: number;
  cor: string;
  opacidade?: number;
}

export function Faixa({ y = SOBRA_DO_FUNDO.topo, ate, cor, opacidade }: FaixaProps) {
  return (
    <rect
      x={SOBRA_DO_FUNDO.esquerda}
      y={y}
      width={SOBRA_DO_FUNDO.largura}
      height={ate - y}
      fill={cor}
      opacity={opacidade}
    />
  );
}
