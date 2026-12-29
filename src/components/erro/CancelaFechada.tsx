import { useId } from 'react';
import styles from './Cancela.module.css';
import { Listras, Poste, Rua } from './PecasDaCancela';

export function CancelaFechada() {
  const listras = useId();

  return (
    <div className={styles.cena}>
      <div className={styles.recado}>
        <span className={styles.lendo}>Lendo a placa…</span>
        <span className={styles.recusada}>
          <strong>Placa sem cadastro</strong>a cancela não abre
        </span>
      </div>
      <svg className={styles.desenho} viewBox="0 0 620 262" focusable="false">
        <Listras id={listras} />
        <Rua />
        <g className={styles.carro}>
          <ellipse className={styles.sombra} cx="310" cy="219" rx="112" ry="6" />
          <path className={styles.lataria} d="M236 100l18-52q4-12 17-12h78q13 0 17 12l18 52z" />
          <path className={styles.vidro} d="M253 96l13-40q2-7 10-7h68q8 0 10 7l13 40z" />
          <path className={styles.reflexo} d="M288 49h18l-22 47h-20z" />
          <rect className={styles.lataria} x="216" y="94" width="188" height="98" rx="22" />
          <rect className={styles.lataria} x="220" y="78" width="26" height="14" rx="6" />
          <rect className={styles.lataria} x="374" y="78" width="26" height="14" rx="6" />
          <rect className={styles.pneu} x="222" y="186" width="34" height="34" rx="8" />
          <rect className={styles.pneu} x="364" y="186" width="34" height="34" rx="8" />
          <g className={styles.farois}>
            <circle className={styles.clarao} cx="241" cy="116" r="24" />
            <circle className={styles.clarao} cx="379" cy="116" r="24" />
            <circle className={styles.farol} cx="241" cy="116" r="12" />
            <circle className={styles.farol} cx="379" cy="116" r="12" />
          </g>
          <rect className={styles.placa} x="254" y="156" width="112" height="52" rx="7" />
          <path className={styles.tarja} d="M255.5 170v-6q0-6 6-6h97q6 0 6 6v6z" />
          <text className={styles.pais} x="310" y="167.5">
            BRASIL
          </text>
          <text className={styles.numero} x="310" y="198">
            404
          </text>
          <rect className={styles.leitura} x="256" y="172" width="4" height="34" rx="2" />
        </g>
        <Poste className={styles.sinalDaLeitura} />
        <path className={styles.apoio} d="M118 145v71" />
        <rect className={styles.braco} x="112" y="130" width="366" height="15" rx="4" fill={`url(#${listras})`} />
      </svg>
    </div>
  );
}
