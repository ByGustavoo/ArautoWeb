import { useId } from 'react';

interface LuzProps {
  x: number;
  y: number;
  largura: number;
  altura: number;
}

export function Luz({ x, y, largura, altura }: LuzProps) {
  const id = useId();
  return (
    <>
      <radialGradient id={id}>
        <stop stopColor="var(--luz)" stopOpacity="var(--forca-da-luz)" />
        <stop offset="1" stopColor="var(--luz)" stopOpacity="0" />
      </radialGradient>
      <ellipse cx={x} cy={y} rx={largura} ry={altura} fill={`url(#${id})`} />
    </>
  );
}
