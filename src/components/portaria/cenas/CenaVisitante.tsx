import { useId } from 'react';
import { Cabeca, Pescoco } from './Cabeca';
import { Cena, PE_DO_FUNDO } from './Cena';
import { Faixa } from './Faixa';
import { Luz } from './Luz';
import { TRONCO_LARGO, Tronco } from './Tronco';
import styles from './Cenas.module.css';

export function CenaVisitante() {
  return (
    <Cena>
      <Parede />
      <Faixa y={150} ate={PE_DO_FUNDO} cor="var(--calcada)" />
      <Faixa y={150} ate={153} cor="var(--meio-fio)" />
      <Entrada />
      <Interfone />
      <Planta />
      <Visitante />
    </Cena>
  );
}

function Parede() {
  const revestimento = useId();
  return (
    <>
      <pattern id={revestimento} y="18" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="1.4" fill="var(--rejunte)" />
      </pattern>
      <Faixa ate={150} cor="var(--parede)" />
      <Faixa ate={150} cor={`url(#${revestimento})`} />
    </>
  );
}

function Entrada() {
  const vidro = useId();
  return (
    <>
      <linearGradient id={vidro} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="var(--interior-alto)" />
        <stop offset="1" stopColor="var(--interior)" />
      </linearGradient>
      <rect x="172" y="30" width="116" height="122" rx="3" fill="var(--batente)" />
      <rect x="180" y="38" width="100" height="112" fill={`url(#${vidro})`} />
      <path d="M200 150V118H246V150Z" fill="var(--movel)" />
      <rect x="196" y="114" width="54" height="5" rx="2" fill="var(--movel-claro)" />
      <rect x="212" y="62" width="26" height="19" rx="1.5" fill="var(--quadro)" />
      <path d="M214 79l7-9 5 5 4-4 6 8z" fill="var(--copa)" />
      <path d="M263 38v12" stroke="var(--batente)" strokeWidth="1.6" />
      <circle cx="263" cy="56" r="6" fill="#fff3cf" />
      <rect x="227.5" y="38" width="5" height="112" fill="var(--batente)" />
      <path d="M221 88v24M239 88v24" stroke="#f2f5ff" strokeWidth="3.6" />
      <path d="M184 134L222 38H226V48L190 142Z" fill="#fff" opacity="0.2" />
      <path d="M236 128L271 38H279L236 146Z" fill="#fff" opacity="0.14" />
      <Luz x={230} y={96} largura={120} altura={90} />
      <path d="M160 22H300L306 42H154Z" fill="var(--uniforme)" />
      <path
        d="M183.3 22H206.6L205 42H179.3ZM230 22H253.3L255.3 42H230ZM276.6 22H300L306 42H280.6Z"
        fill="#eef2ff"
      />
      <path d="M154 42H306V45a4 4 0 0 1-4 4H158a4 4 0 0 1-4-4Z" fill="var(--uniforme-escuro)" />
    </>
  );
}

function Interfone() {
  return (
    <>
      <rect x="133" y="38" width="15" height="27" rx="3" fill="var(--aparelho)" />
      <rect x="136" y="42" width="9" height="7" rx="1" fill="var(--visor)" />
      <circle cx="138" cy="54" r="1.3" fill="#dfe6ff" />
      <circle cx="143" cy="54" r="1.3" fill="#dfe6ff" />
      <circle cx="140.5" cy="59" r="1.5" fill="var(--liberado)" />
    </>
  );
}

function Planta() {
  return (
    <g transform="translate(-6 0)">
      <ellipse cx="303" cy="163" rx="17" ry="4" fill="var(--sombra)" opacity="0.45" />
      <path d="M303 130C284 124 280 106 286 94C299 99 304 114 303 130Z" fill="var(--folha)" />
      <path d="M303 130C303 108 310 95 322 91C326 107 319 124 303 130Z" fill="var(--folha-sombra)" />
      <path d="M302 130C294 112 296 92 303 82C311 94 311 114 304 130Z" fill="var(--folha-clara)" />
      <path d="M291 134h24l-3.5 28h-17z" fill="var(--vaso)" />
      <path d="M306 138h8.5l-3 24h-8.5z" fill="var(--vaso-sombra)" />
      <rect x="289" y="130" width="28" height="6" rx="2" fill="var(--vaso-claro)" />
    </g>
  );
}

function Visitante() {
  return (
    <g data-chega="lado" className={styles.visitante} transform="translate(82 78) scale(1.22)">
      <path
        d="M-28 2C-31-28-16-36 0-36S31-28 28 2C27 20 31 34 37 46C28 56 14 54 9 48H-9C-14 54-28 56-37 46C-31 34-27 20-28 2Z"
        fill="var(--cabelo-sombra)"
      />
      <BracoAcenando />
      <Pescoco />
      <Tronco forma={TRONCO_LARGO} />
      <path
        d="M-13.5 29.5C-8 41 8 41 13.5 29.5L7.5 27.5V31C4 36-4 36-7.5 31V27.5Z"
        fill="var(--pele)"
      />
      <path d="M-15 30.5C-8 43 8 43 15 30.5" stroke="var(--roupa-clara)" strokeWidth="2" />
      <path d="M-28 38C-8 56 14 84 24 112" stroke="var(--alca)" strokeWidth="5.2" />
      <path d="M-26 41.5C-7 59 13 86 22.5 113" stroke="var(--roupa-escura)" opacity="0.6" />
      <path d="M31 66C29 78 28 88 28 98" stroke="var(--roupa-escura)" strokeWidth="1.8" opacity="0.7" />
      <Cabeca comOrelhas={false} />
      <path
        d="M-21 6C-25-20-13-31 2-31C18-31 25-18 21 6C18-1 14-9 12.5-15.5C4-8-8-5-15-6C-18-3-20 1-21 6Z"
        fill="var(--cabelo)"
      />
      <path
        d="M-27.5 2C-29-14-24-26-15-31C-22-20-22-6-22 8C-22 24-24 36-30 47C-33 48-35 47-37 46C-31 34-27.5 20-27.5 2ZM27.5 2C29-14 24-26 15-31C22-20 22-6 22 8C22 24 24 36 30 47C33 48 35 47 37 46C31 34 27.5 20 27.5 2Z"
        fill="var(--cabelo)"
      />
      <path d="M-14-21C-9-26-3-27.5 3-27" stroke="var(--cabelo-brilho)" strokeWidth="2.6" />
      <path
        d="M-25 10C-25 22-27 32-30 40M25 12C25 22 26 30 29 38"
        stroke="var(--cabelo-brilho)"
        strokeWidth="1.8"
        opacity="0.75"
      />
      <circle cx="-20.5" cy="11" r="1.7" fill="var(--ouro)" />
      <circle cx="20.5" cy="11" r="1.7" fill="var(--ouro)" />
    </g>
  );
}

function BracoAcenando() {
  return (
    <>
      <path d="M30 53L51.5 57.5L60 28" stroke="var(--pele)" strokeWidth="9.4" />
      <path d="M17 30c14 3 24 9 31.4 16.8l-5.8 18.4L17 62z" fill="var(--roupa-escura)" />
      <path d="M17 30c13 2.5 22.5 8 29.2 15.3l-5.8 19.3L17 62z" fill="var(--roupa)" />
      <g transform="translate(60.4 26) rotate(15) scale(.78)">
        <path d="M-17.5-19c.4-4.6 2.4-8.4 5.5-11M-23.5-19.5c.4-7 3.5-12.8 8.5-16.5" stroke="var(--ouro)" strokeWidth="2.6" />
        <circle r="5.1" fill="var(--pele)" />
        <path d="M-5.1 3C-5.4-2-10-4-10-9v-7h20v8c0 5-4.6 6-4.9 11z" fill="var(--pele)" />
        <path
          d="M-6-5.5c-4-1.5-7-4.5-8.6-9M-6.9-13l-3.9-11M-2.4-13l-1.3-15M2.4-13l1.8-14.2M6.9-12l4.7-9.8"
          stroke="var(--pele)"
          strokeWidth="5.9"
        />
        <path
          d="M-7.6-5.6c3-.4 5-2.4 5.4-5.4M-4.7-15v-5M0-15.5v-5M4.7-15l.8-5"
          stroke="var(--pele-sombra)"
          strokeWidth="1.1"
        />
      </g>
    </>
  );
}
