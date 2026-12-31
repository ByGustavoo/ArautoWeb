import { Cabeca } from './Cabeca';
import { Caixa } from './Caixa';
import { Cena } from './Cena';
import { Estante } from './Estante';
import { Luz } from './Luz';
import { TRONCO_ESGUIO, Tronco } from './Tronco';
import styles from './Cenas.module.css';

export function CenaMorador() {
  return (
    <Cena>
      <Estante deslocamento={-148} />
      <Luz x={160} y={70} largura={160} altura={118} />
      <g data-chega="baixo" className={styles.morador} transform="translate(-27.2 -11.2) scale(1.17)">
        <Morador />
        <path d="M136 150H184V156C172 160 148 160 136 156Z" fill="var(--roupa-escura)" opacity="0.6" />
        <path d="M130.5 113L120 135.5L132.5 148.5" stroke="var(--manga)" strokeWidth="12.4" />
        <path d="M189.5 113L200 135.5L187.5 148.5" stroke="var(--manga)" strokeWidth="12.4" />
        <path d="M126.5 113L117.2 132.5" stroke="var(--roupa-clara)" strokeWidth="2.4" opacity="0.7" />
        <Caixa x={133} y={111} largura={54} altura={38} profundidade={8} etiqueta={{ x: 27, y: 9 }} />
        <MaoSobACaixa />
      </g>
    </Cena>
  );
}

function MaoSobACaixa() {
  return (
    <>
      <path d="M137 151.5H150M183 151.5H170" stroke="var(--pele)" strokeWidth="8.5" />
      <path d="M137.5 149L144.5 143.5M182.5 149L175.5 143.5" stroke="var(--pele)" strokeWidth="5.2" />
      <path d="M143 148.5L147.5 145.5M177 148.5L172.5 145.5" stroke="var(--pele-sombra)" strokeWidth="1.1" />
    </>
  );
}

function Morador() {
  return (
    <g transform="translate(160 58) scale(1.12)">
      <path d="M-10 8H10V29C10 31.5 11 33 13.5 35C7 43-7 43-13.5 35C-11 33-10 31.5-10 29Z" fill="var(--pele)" />
      <path d="M-10 16C-5 27 5 27 10 16V28C5 33-5 33-10 28Z" fill="var(--pele-sombra)" opacity="0.75" />
      <Tronco forma={TRONCO_ESGUIO} />
      <path d="M-11.5 34C-6.5 40.5 6.5 40.5 11.5 34" stroke="var(--gola)" strokeWidth="3.4" />
      <g transform="translate(0 -1)">
        <Cabeca comBoca={false} />
        <path
          d="M-19-1C-17 4-14 6-10 5.5C-6 4-3 6.3 0 6.3S6 4 10 5.5C14 6 17 4 19-1V5C19 18 8.5 25.5 0 25.5S-19 18-19 5Z"
          fill="var(--cabelo)"
        />
        <path d="M-6.5 10C-3.5 11.2 3.5 11.2 6.5 10C5.8 15.5-5.8 15.5-6.5 10Z" fill="#fff" />
        <path
          d="M-20.5-2C-26-24-15-34 1-34C18-34 25-23 20.5-2C18-5 17-9 16.5-13C8-10.5-7-10.5-15.5-14C-16-9-18-5-20.5-2Z"
          fill="var(--cabelo)"
        />
        <path d="M-14-24C-9-29-2-30.5 5-29.5" stroke="var(--cabelo-brilho)" strokeWidth="2.4" />
      </g>
    </g>
  );
}
