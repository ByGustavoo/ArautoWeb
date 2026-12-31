import { Cabeca, Pescoco } from './Cabeca';
import { Caixa } from './Caixa';
import { Cena, PE_DO_FUNDO } from './Cena';
import { Estante } from './Estante';
import { Faixa } from './Faixa';
import { Luz } from './Luz';
import { TRONCO_LARGO, Tronco } from './Tronco';
import styles from './Cenas.module.css';

const PAINEIS_DO_BALCAO = Array.from({ length: 10 }, (_, indice) => 6 + (indice - 3) * 80);

export function CenaEncomenda() {
  return (
    <Cena>
      <Estante />
      <Luminaria />
      <g data-chega="baixo" className={styles.porteiro}>
        <Porteiro />
      </g>
      <Balcao />
      <path d="M36 143.5H94M108 143.5H198M210 143.5H282" stroke="var(--sombra)" strokeWidth="3" strokeLinecap="butt" opacity="0.14" />
      <Caixa x={108} y={111} largura={84} altura={31} profundidade={9} etiqueta={{ x: 55, y: 8 }} />
      <Caixa x={36} y={112} largura={54} altura={30} profundidade={8} />
      <Caixa x={210} y={112} largura={66} altura={30} profundidade={9} etiqueta={{ x: 38, y: 8 }} />
      <Caixa x={220} y={81} largura={44} altura={28} profundidade={7} />
    </Cena>
  );
}

function Luminaria() {
  return (
    <>
      <path d="M262-400V15" stroke="var(--batente)" strokeWidth="2" />
      <path d="M244 28C244 18 252 14 262 14S280 18 280 28Z" fill="var(--uniforme)" />
      <ellipse cx="262" cy="28.5" rx="18" ry="2.8" fill="var(--farol)" />
      <Luz x={262} y={60} largura={120} altura={86} />
    </>
  );
}

function Balcao() {
  return (
    <>
      <Faixa y={152} ate={PE_DO_FUNDO} cor="var(--balcao)" />
      {PAINEIS_DO_BALCAO.map((x) => (
        <rect key={x} x={x} y="166" width="68" height="14" fill="var(--balcao-painel)" />
      ))}
      <Faixa y={142} ate={155} cor="var(--tampo)" />
      <Faixa y={142} ate={145} cor="var(--tampo-brilho)" />
      <Faixa y={155} ate={159} cor="var(--sombra)" opacidade={0.4} />
    </>
  );
}

function Porteiro() {
  return (
    <g transform="translate(150 50) scale(1.17)">
      <Pescoco />
      <Tronco forma={TRONCO_LARGO} />
      <path d="M-6 36H6L4 43L8 78L0 88L-8 78L-4 43Z" fill="var(--marinho)" />
      <path d="M-5.5 36H5.5L3.5 43H-3.5Z" fill="var(--marinho-claro)" />
      <path d="M-14.5 28L-7 26.5L0 37L-10 47L-19 33Z" fill="var(--gola)" />
      <path d="M14.5 28L7 26.5L0 37L10 47L19 33Z" fill="var(--gola-sombra)" />
      <Cabeca />
      <path
        d="M-19.5-13V-1C-17-2-16.5-6-16.5-11ZM19.5-13V-1C17-2 16.5-6 16.5-11Z"
        fill="var(--cabelo)"
      />
      <Quepe />
    </g>
  );
}

function Quepe() {
  return (
    <>
      <path d="M-24-17C-30-27-22-38 0-39S30-27 24-17Z" fill="var(--uniforme)" />
      <path d="M4-39C28-37 29-27 24-17H10C15-25 13-34 4-39Z" fill="var(--uniforme-escuro)" />
      <path d="M-19-26C-17.5-30-14-32.5-10-33.6" stroke="var(--azul-claro)" strokeWidth="2.4" />
      <path d="M-22-19H22V-11H-22Z" fill="var(--marinho)" />
      <path
        d="M-22-12C-10-16 10-16 22-12C26-9 24-5.5 20-6.5C7-10.5-7-10.5-20-6.5C-24-5.5-26-9-22-12Z"
        fill="var(--aba)"
      />
      <path d="M-14-11.5C-5-13.4 3-13.5 9-12.8" stroke="var(--pneu-brilho)" strokeWidth="1.6" />
      <path d="M0-35L6-33V-28C6-25 3-23.5 0-22.5C-3-23.5-6-25-6-28V-33Z" fill="var(--ouro)" />
      <circle cy="-29" r="2.1" fill="var(--marinho)" />
    </>
  );
}
