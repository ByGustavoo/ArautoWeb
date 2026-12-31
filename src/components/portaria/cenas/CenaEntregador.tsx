import { useId } from 'react';
import { Cena, PE_DO_FUNDO } from './Cena';
import { Faixa } from './Faixa';
import { Luz } from './Luz';
import styles from './Cenas.module.css';

interface Janelas {
  x: number;
  y: number;
  colunas: number;
  andares: number;
  acesas: number[];
}

const JANELAS_DE_LONGE: Janelas[] = [
  { x: 4, y: 66, colunas: 3, andares: 5, acesas: [2, 7] },
  { x: 41, y: 42, colunas: 3, andares: 6, acesas: [5, 9, 13] },
  { x: 243, y: 82, colunas: 3, andares: 4, acesas: [3, 8] },
  { x: 282, y: 64, colunas: 3, andares: 6, acesas: [0, 5, 11] },
];

const JANELAS_DE_PERTO: Janelas[] = [
  { x: 99, y: 96, colunas: 3, andares: 3, acesas: [1, 6] },
  { x: 138, y: 70, colunas: 3, andares: 5, acesas: [0, 10] },
  { x: 184, y: 96, colunas: 4, andares: 3, acesas: [1] },
];

const GIRO_DOS_RAIOS = [0, 60, 120];

export function CenaEntregador() {
  return (
    <Cena>
      <Rua />
      <Cancela />
      <Facho />
      <g data-chega="rua">
        <ellipse cx="146" cy="166" rx="96" ry="5" fill="var(--sombra)" opacity="0.6" />
        <path d="M57 140a26 26 0 0 1 52 0z" fill="var(--grafite)" />
        <Roda x={82} />
        <Roda x={220} />
        <g className={styles.entregador} transform="translate(-6 11) scale(1.1)">
          <Moto />
          <Bolsa />
          <Piloto />
        </g>
      </g>
    </Cena>
  );
}

function Rua() {
  const ceu = useId();
  return (
    <>
      <linearGradient id={ceu} x1="0" y1="0" x2="0" y2="176" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--ceu-alto)" />
        <stop offset="1" stopColor="var(--ceu-baixo)" />
      </linearGradient>
      <Faixa ate={PE_DO_FUNDO} cor={`url(#${ceu})`} />
      <circle cx="212" cy="27" r="10" fill="var(--astro)" />
      <Luz x={212} y={27} largura={44} altura={44} />
      <path d="M-240 150V96H-150V74H-96V104H-52V84H-4V58H34V34H78V150ZM236 150V74H276V56H324V92H372V70H424V100H560V150Z" fill="var(--predio-longe)" />
      {JANELAS_DE_LONGE.map((janelas) => (
        <Fachada key={janelas.x} {...janelas} />
      ))}
      <path d="M92 150V88H132V62H176V88H226V150Z" fill="var(--predio-perto)" />
      {JANELAS_DE_PERTO.map((janelas) => (
        <Fachada key={janelas.x} {...janelas} />
      ))}
      <Arvore x={16} escala={0.95} />
      <Arvore x={234} escala={0.8} />
      <Faixa y={146} ate={152} cor="var(--meio-fio)" />
      <Faixa y={152} ate={PE_DO_FUNDO} cor="var(--rua)" />
      <path
        d="M-238 169H560"
        stroke="var(--faixa-da-rua)"
        strokeWidth="2.6"
        strokeDasharray="30 28"
        strokeLinecap="butt"
      />
    </>
  );
}

function Fachada({ x, y, colunas, andares, acesas }: Janelas) {
  return Array.from({ length: colunas * andares }, (_, indice) => (
    <rect
      key={indice}
      x={x + (indice % colunas) * 11}
      y={y + Math.floor(indice / colunas) * 13}
      width="6"
      height="8"
      rx="1"
      fill={acesas.includes(indice) ? 'var(--janela-acesa)' : 'var(--janela)'}
    />
  ));
}

function Arvore({ x, escala }: { x: number; escala: number }) {
  return (
    <g transform={`translate(${x} 152) scale(${escala})`}>
      <rect x="-2.5" y="-22" width="5" height="22" rx="1" fill="var(--tronco)" />
      <circle cy="-34" r="17" fill="var(--copa)" />
      <circle cx="-10" cy="-26" r="11" fill="var(--copa)" />
      <circle cx="11" cy="-25" r="11" fill="var(--copa-sombra)" />
      <circle cx="-5" cy="-39" r="7" fill="var(--copa-clara)" opacity="0.55" />
    </g>
  );
}

function Cancela() {
  return (
    <>
      <rect x="292" y="96" width="13" height="52" rx="3" fill="var(--batente)" />
      <rect x="289" y="91" width="19" height="8" rx="3" fill="var(--uniforme)" />
      <circle cx="298.5" cy="107" r="3" fill="var(--liberado)" />
      <path d="M298 95L262 8" stroke="#fff" strokeWidth="7" />
      <path
        d="M294.5 86.5l-5-12M284.5 62.5l-5-12M274.5 38.3l-5-12"
        stroke="var(--alerta)"
        strokeWidth="7"
        strokeLinecap="butt"
      />
    </>
  );
}

function Facho() {
  const id = useId();
  return (
    <>
      <linearGradient id={id} x1="0" x2="1">
        <stop stopColor="var(--farol)" stopOpacity="0.5" />
        <stop offset="1" stopColor="var(--farol)" stopOpacity="0" />
      </linearGradient>
      <path d="M238 78L322 58V136L238 90Z" fill={`url(#${id})`} />
    </>
  );
}

function Roda({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 143)`}>
      <circle r="22" fill="var(--pneu)" />
      <circle r="14.5" fill="var(--aro)" />
      <circle r="11.5" fill="var(--grafite-claro)" />
      <g data-gira>
        {GIRO_DOS_RAIOS.map((giro) => (
          <path key={giro} d="M-11 0H11" transform={`rotate(${giro})`} stroke="var(--aro)" strokeWidth="2.4" />
        ))}
      </g>
      <circle r="4.4" fill="#f3f5fc" />
      <circle r="1.8" fill="var(--metal)" />
      <path d="M-15-12a19 19 0 0 1 9-6" stroke="var(--pneu-brilho)" strokeWidth="2" />
    </g>
  );
}

function Moto() {
  return (
    <>
      <path d="M192 62l13 57" stroke="var(--metal)" strokeWidth="7" />
      <path d="M191 62l13 57" stroke="var(--metal-claro)" strokeWidth="2.6" />
      <rect x="99" y="118" width="32" height="7" rx="3.5" fill="var(--metal)" />
      <rect x="99" y="118" width="8" height="7" rx="3.5" fill="var(--metal-claro)" />
      <path
        d="M54 112C48 97 53 84 69 84h59c8 0 12 5 13 12l2 8h22c6 0 9-3 11-9l12-38c1-3 9-3 10 1l6 30c-12 2-20 8-24 20-1 5-4 8-10 8h-68c0-14-9-22-22-22s-24 6-26 18z"
        fill="var(--azul)"
      />
      <path
        d="M143 104h22c6 0 9-3 11-9l5-15 4 9c-3 5-5 11-6 19-1 5-4 8-10 8h-24z"
        fill="var(--azul-escuro)"
      />
      <path d="M53 109C48 96 53 84 69 84H93C75 86 62 92 58 107z" fill="var(--azul-claro)" opacity="0.75" />
      <path d="M102 116c0-6-2-11-5-15h44l2 3v12z" fill="var(--azul-escuro)" opacity="0.6" />
      <path d="M188 57c1-3 9-3 10 1l3 15c-6-3-12-3-17-1z" fill="var(--azul-claro)" opacity="0.6" />
      <path d="M182 101c4-14 15-19 28-17 10 2 17 9 19 18-13-7-31-8-47-1z" fill="var(--uniforme)" />
      <path d="M190 94c6-6 14-7 21-5" stroke="var(--azul-claro)" strokeWidth="2.4" />
      <path d="M194 57h9a6 6 0 0 1 6 6v3a6 6 0 0 1-6 6h-6z" fill="var(--aro)" />
      <path d="M200 58h3a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-1z" fill="var(--lanterna)" />
      <path d="M192 60l-9-14h-10" stroke="var(--metal)" strokeWidth="4.5" />
      <path d="M186 50l3-13" stroke="var(--metal)" strokeWidth="2.4" />
      <ellipse cx="190" cy="34" rx="6" ry="4.2" fill="var(--grafite-claro)" />
      <path d="M92 84a6 6 0 0 1 6-8h26a7 7 0 0 1 7 8z" fill="var(--grafite)" />
      <path d="M49 94l7 1.5-1.5 7.5-5.5-1z" fill="var(--alerta)" />
      <path d="M55 82.5H92" stroke="var(--metal)" strokeWidth="5" />
    </>
  );
}

function Bolsa() {
  return (
    <g transform="translate(51 34) scale(.84)">
      <rect width="54" height="56" rx="6" fill="var(--ambar)" />
      <path d="M37 0h11a6 6 0 0 1 6 6v44a6 6 0 0 1-6 6H31z" fill="var(--ambar-escuro)" opacity="0.7" />
      <path d="M0 14V6a6 6 0 0 1 6-6h42a6 6 0 0 1 6 6v8z" fill="var(--ambar-claro)" />
      <path d="M0 15h54" stroke="var(--ambar-dobra)" strokeWidth="2" />
      <path d="M8 0V56M46 0V56" stroke="var(--ambar-dobra)" strokeWidth="3.4" strokeLinecap="butt" />
      <rect x="22" y="11" width="10" height="8" rx="2" fill="var(--fecho)" />
      <path
        d="M27 23c-7 0-10.5 4.7-10.5 9.3C16.5 39.3 27 48 27 48s10.5-8.7 10.5-15.7C37.5 27.7 34 23 27 23z"
        fill="#fff6e3"
      />
      <circle cx="27" cy="32.5" r="4" fill="var(--ambar-escuro)" />
    </g>
  );
}

function Piloto() {
  return (
    <>
      <path d="M112 78l33 7-2 20" stroke="var(--grafite-claro)" strokeWidth="17" />
      <path d="M114 73l28 6" stroke="var(--pneu-brilho)" strokeWidth="3" />
      <path d="M134 103h14c7 0 11 4 12 9h-26z" fill="#f3f5fc" />
      <path d="M134 109h26v3h-26z" fill="var(--roupa)" />
      <path d="M116 34h17v14h-17z" fill="var(--pele-sombra)" />
      <path d="M97 83c-1-21 6-38 20-42 13-3 22 4 21 15l-4 27z" fill="var(--roupa)" />
      <path d="M97 83c-1-21 6-38 20-42l4-.5C110 48 106 62 107 83z" fill="var(--roupa-clara)" opacity="0.6" />
      <path d="M99 64l37 3-1 7-37-3z" fill="var(--refletivo)" />
      <path d="M126 53l17 17 27-18" stroke="var(--roupa-escura)" strokeWidth="13" />
      <path d="M128 50l15 14 22-15" stroke="var(--roupa)" strokeWidth="5" />
      <path d="M154.4 54.6L161.6 65.4" stroke="var(--refletivo)" strokeWidth="4" strokeLinecap="butt" />
      <path d="M171 50l5-3" stroke="var(--grafite)" strokeWidth="11" />
      <path d="M112 43C118 49 127 50 135 47" stroke="var(--roupa-escura)" strokeWidth="4" />
      <path d="M119 26H143V36.5C143 42 139.5 45 134.5 45H131C124 45 119 40 119 33Z" fill="var(--pele)" />
      <path d="M135.5 40.5q3.5 3.2 6.5-.5" stroke="var(--boca)" strokeWidth="1.6" />
      <path d="M106 28c0-14 9-24 23-24 12 0 20 8 21 18l-24 3-2 18h-7c-7-3-11-8-11-15z" fill="var(--ambar)" />
      <path
        d="M106 28c0-14 9-24 23-24l3 .2C120 8 113 17 114 30c.3 5 2 9 4 13h-1c-7-3-11-8-11-15z"
        fill="var(--ambar-escuro)"
        opacity="0.7"
      />
      <path d="M121 10c5-3 11-3 15-1" stroke="var(--ambar-brilho)" strokeWidth="2.6" />
      <path d="M125 17c9-3 19-2 26 2 2 5 2 9 1 14-10 2-20 2-27 0-2-5-2-11 0-16z" fill="var(--viseira)" />
      <path d="M133 20l-3 9M139 20.5l-2 6" stroke="var(--reflexo)" strokeWidth="2.6" />
    </>
  );
}
