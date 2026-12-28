import { useRef } from 'react';
import { Search, X } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './CampoBusca.module.css';

interface CampoBuscaProps {
  rotulo: string;
  valor: string;
  className?: string;
  limpavel?: boolean;
  aoMudar: (valor: string) => void;
}

export function CampoBusca({ rotulo, valor, className, limpavel = false, aoMudar }: CampoBuscaProps) {
  const campo = useRef<HTMLInputElement>(null);
  const limpar = () => {
    aoMudar('');
    campo.current?.focus();
  };

  return (
    <label className={juntarClasses(styles.busca, className)}>
      <Search size={16} strokeWidth={2} aria-hidden="true" />
      <input
        ref={campo}
        role="searchbox"
        aria-label={rotulo}
        placeholder={rotulo}
        autoComplete="off"
        spellCheck={false}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
      />
      {limpavel && valor ? (
        <button type="button" className={styles.limpar} aria-label="Limpar a busca" onClick={limpar}>
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </label>
  );
}
