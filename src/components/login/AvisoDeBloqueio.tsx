import { formatarContagem } from '@/utils/formatarContagem';
import styles from './AvisoDeBloqueio.module.css';

export function AvisoDeBloqueio({ falta, total }: { falta: number; total: number }) {
  const minutos = Math.ceil(total / 60);
  return (
    <div className={styles.aviso}>
      <p className="visually-hidden" role="alert">
        Muitas senhas erradas seguidas. Você pode tentar de novo em {minutos} {minutos === 1 ? 'minuto' : 'minutos'}.
      </p>
      <svg className={styles.relogio} viewBox="0 0 48 48" aria-hidden="true">
        <circle className={styles.trilho} cx="24" cy="24" r="20" />
        <circle className={styles.restante} cx="24" cy="24" r="20" pathLength={1} style={{ strokeDashoffset: 1 - falta / total }} />
        <path d="M18 23v-3a6 6 0 0 1 12 0v3M16 23h16v10H16z" />
      </svg>
      <div aria-hidden="true">
        <strong className={styles.titulo}>Muitas senhas erradas seguidas</strong>
        <span className={styles.detalhe}>
          Você pode tentar de novo em <b className={styles.contagem}>{formatarContagem(falta)}</b>
        </span>
      </div>
    </div>
  );
}
