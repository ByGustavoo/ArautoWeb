import { Osso } from '@/components/ui/Esqueleto';
import styles from './Usuarios.module.css';

const CAMPOS = ['Nome completo', 'Usuário'];

export function FichaCarregando() {
  return (
    <div className={styles.ficha}>
      <header className={styles.topo}>
        <Osso className={styles.retrato} largura={56} altura={56} />
        <div>
          <h2>
            <Osso largura={206} />
          </h2>
          <p>
            <Osso largura={262} />
          </p>
        </div>
        <Osso largura={52} altura={22} />
      </header>
      <div className={styles.dupla}>
        {CAMPOS.map((campo) => (
          <div key={campo} className={styles.grupo}>
            <span className={styles.rotulo}>{campo}</span>
            <Osso largura="100%" altura={46} />
          </div>
        ))}
      </div>
      <div className={styles.grupo}>
        <span className={styles.rotulo}>Perfil</span>
        <div className={styles.perfis}>
          <Osso largura="100%" altura={82} />
          <Osso largura="100%" altura={82} />
        </div>
      </div>
      <Osso largura="100%" altura={76} />
      <div className={styles.rodape}>
        <Osso largura={186} altura={52} />
      </div>
    </div>
  );
}
