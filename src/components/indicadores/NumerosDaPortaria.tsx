import styles from './NumerosDaPortaria.module.css';

export interface NumeroDaPortaria {
  rotulo: string;
  valor: string;
  detalhe: string;
}

export function NumerosDaPortaria({ numeros }: { numeros: NumeroDaPortaria[] }) {
  return (
    <dl className={styles.numeros}>
      {numeros.map(({ rotulo, valor, detalhe }) => (
        <div key={rotulo}>
          <dt>{rotulo}</dt>
          <dd className={styles.valor}>{valor}</dd>
          <dd className={styles.detalhe}>{detalhe}</dd>
        </div>
      ))}
    </dl>
  );
}
