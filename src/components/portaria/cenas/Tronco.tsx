import { useId } from 'react';

interface FormaDoTronco {
  contorno: string;
  sombra: string;
  brilho: string;
}

export const TRONCO_LARGO: FormaDoTronco = {
  contorno: 'M-43 150V62C-43 43-30 34-13.5 29.5C-8 38 8 38 13.5 29.5C30 34 43 43 43 62V150Z',
  sombra: 'M20 24C30 60 26 100 14 150H60V24Z',
  brilho: 'M-43 62C-43 43-30 34-13.5 29.5L-20 38C-32 44-36 54-36 70V150H-43Z',
};

export const TRONCO_ESGUIO: FormaDoTronco = {
  contorno:
    'M-34 62C-34 48-28 42-18 38L-11 33.5C-6 39 6 39 11 33.5L18 38C28 42 34 48 34 62L28 84C24 98 24 120 25 150H-25C-24 120-24 98-28 84Z',
  sombra: 'M17 30C22 60 16 100 8 150H50V30Z',
  brilho: 'M-34 62C-34 48-28 42-18 38L-19 43C-26 47-29 52-29 62L-23 84V150H-34Z',
};

export function Tronco({ forma }: { forma: FormaDoTronco }) {
  const recorte = useId();
  return (
    <>
      <clipPath id={recorte}>
        <path d={forma.contorno} />
      </clipPath>
      <path d={forma.contorno} fill="var(--roupa)" />
      <g clipPath={`url(#${recorte})`}>
        <path d={forma.sombra} fill="var(--roupa-escura)" opacity="0.55" />
        <path d={forma.brilho} fill="var(--roupa-clara)" opacity="0.5" />
      </g>
    </>
  );
}
