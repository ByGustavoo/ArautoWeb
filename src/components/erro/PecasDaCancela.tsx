import styles from './Cancela.module.css';

export function Listras({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="44" height="16" patternUnits="userSpaceOnUse" patternTransform="skewX(-25)">
        <rect className={styles.branco} width="44" height="16" />
        <rect className={styles.vermelho} width="22" height="16" />
      </pattern>
    </defs>
  );
}

export function Rua() {
  return (
    <g>
      <rect className={styles.asfalto} x="-400" y="216" width="1420" height="46" />
      <path className={styles.guia} d="M-400 216h1420" />
      <path className={styles.faixa} d="M-390 240h1400" />
    </g>
  );
}

export function Poste({ className }: { className?: string }) {
  return (
    <g>
      <rect className={styles.poste} x="470" y="116" width="44" height="100" rx="8" />
      <rect className={styles.leitor} x="481" y="172" width="22" height="26" rx="4" />
      <g className={className}>
        <circle className={styles.halo} cx="492" cy="102" r="17" />
        <circle className={styles.lampada} cx="492" cy="102" r="9" />
      </g>
    </g>
  );
}
