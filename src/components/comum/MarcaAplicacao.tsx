import { NOME_APLICACAO, SLOGAN_APLICACAO } from '@/constants/aplicacao';
import { SimboloMarca } from './SimboloMarca';
import styles from './MarcaAplicacao.module.css';

export function MarcaAplicacao() {
  return (
    <div className={styles.marca}>
      <SimboloMarca tamanho={62} />
      <div className={styles.texto}>
        <span className={styles.nome}>{NOME_APLICACAO}</span>
        <span className={styles.slogan}>{SLOGAN_APLICACAO}</span>
      </div>
    </div>
  );
}
