import { Cena } from './Cena';
import { Rosto } from './Rosto';
import styles from './Cenas.module.css';

export function CenaEncomenda() {
  return (
    <Cena>
      <path className={styles.fundo} d="M20 12h220v78H20z" />
      <path className={styles.detalheDoFundo} d="M20 36h220v5H20zM20 64h220v5H20z" />
      <path className={styles.detalheDoFundo} d="M34 20h22v16H34zM62 25h16v11H62zM206 46h22v18h-22zM182 52h18v12h-18zM214 22h16v14h-16z" />
      <path className={styles.camisa} d="M42 100v-8c0-16 11-24 25-26 5 6 19 6 24 0 14 2 25 10 25 26v8z" />
      <path className={styles.gravata} d="M75 74h8l-1 6 3 14-6 6-6-6 3-14z" />
      <path className={styles.pescocoDoPorteiro} d="M71 54h16v15c-4 4-12 4-16 0z" />
      <path className={styles.rostoDoPorteiro} d="M62 36h34v13a17 17 0 0 1-34 0z" />
      <path className={styles.cabeloDoPorteiro} d="M61 34h36v8c-3 0-4-2-4-4H65c0 2-1 4-4 4z" />
      <path className={styles.quepe} d="M58 30c0-10 9-16 21-16s21 6 21 16v3H58z" />
      <path className={styles.abaDoQuepe} d="M58 32h42c4 0 5 5 1 6-14-3-30-3-44 0-4-1-3-6 1-6z" />
      <circle className={styles.brasao} cx="79" cy="23" r="3.4" />
      <Rosto x={79} y={45} escala={0.92} />
      <path className={styles.caixa} d="M126 44h72v48h-72z" />
      <path className={styles.caixaEscura} d="M126 44h72v9h-72z" />
      <path className={styles.fita} d="M155 44h14v20l-7-4-7 4z" />
      <path className={styles.etiqueta} d="M176 72h16v12h-16z" />
      <path className={styles.linhaDaEtiqueta} d="M179 76h10M179 80h6" />
      <path className={styles.caixaEscura} d="M202 62h34v30h-34z" />
      <path className={styles.fita} d="M215 62h8v11l-4-3-4 3z" />
      <path className={styles.mangaDaCamisa} d="M106 90l12-10" />
      <path className={styles.maoDoPorteiro} d="M120 78l10-3" />
      <path className={styles.balcao} d="M18 100h224v40H18z" />
      <path className={styles.tampoDoBalcao} d="M10 95a5 5 0 0 1 5-5h230a5 5 0 0 1 5 5v2a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" />
      <path className={styles.divisoria} d="M94 108v32M168 108v32" />
    </Cena>
  );
}
