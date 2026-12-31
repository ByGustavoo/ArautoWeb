import { useId } from 'react';

const CONTORNO = 'M-18.5-7C-18.5-25 18.5-25 18.5-7V4C18.5 15.5 8.5 23 0 23S-18.5 15.5-18.5 4Z';

interface CabecaProps {
  comOrelhas?: boolean;
  comBoca?: boolean;
}

export function Cabeca({ comOrelhas = true, comBoca = true }: CabecaProps) {
  const recorte = useId();
  return (
    <>
      {comOrelhas && (
        <>
          <ellipse cx="-18.6" cy="1.5" rx="3.6" ry="5" fill="var(--pele)" />
          <ellipse cx="18.6" cy="1.5" rx="3.6" ry="5" fill="var(--pele-sombra)" />
          <path d="M-19.6-.5q-1.6 2 .3 4" stroke="var(--pele-traco)" />
        </>
      )}
      <clipPath id={recorte}>
        <path d={CONTORNO} />
      </clipPath>
      <path d={CONTORNO} fill="var(--pele)" />
      <g clipPath={`url(#${recorte})`}>
        <path d="M7-30C15-12 15 8 2 26H30V-30Z" fill="var(--pele-sombra)" opacity="0.38" />
      </g>
      <ellipse cx="-11" cy="7" rx="3.6" ry="2.5" fill="var(--bochecha)" opacity="0.38" />
      <ellipse cx="11" cy="7" rx="3.6" ry="2.5" fill="var(--bochecha)" opacity="0.38" />
      <ellipse cx="-7" cy="-.5" rx="2.1" ry="2.6" fill="var(--olho)" />
      <ellipse cx="7" cy="-.5" rx="2.1" ry="2.6" fill="var(--olho)" />
      <circle cx="-6.2" cy="-1.5" r=".75" fill="#fff" />
      <circle cx="7.8" cy="-1.5" r=".75" fill="#fff" />
      <path
        d="M-10.5-6.4Q-7.2-8.6-3.8-6.8M3.8-6.8Q7.2-8.6 10.5-6.4"
        stroke="var(--sobrancelha)"
        strokeWidth="1.8"
      />
      <path d="M.4.5C1.8 2.8 2 4.6-.6 4.9" stroke="var(--pele-traco)" strokeWidth="1.4" />
      {comBoca && (
        <>
          <path d="M-6 8.6C-3.5 10 3.5 10 6 8.6C5.5 14-5.5 14-6 8.6Z" fill="var(--boca)" />
          <path d="M-5 9.2C-3 10.2 3 10.2 5 9.2L4.3 11C2 11.7-2 11.7-4.3 11Z" fill="#fff" />
        </>
      )}
    </>
  );
}

export function Pescoco() {
  return (
    <>
      <path d="M-7.5 12H7.5V32C4 37-4 37-7.5 32Z" fill="var(--pele)" />
      <path d="M-7.5 16C-3 24 4 24 7.5 18V24C3 29-4 28-7.5 22Z" fill="var(--pele-sombra)" opacity="0.8" />
    </>
  );
}
