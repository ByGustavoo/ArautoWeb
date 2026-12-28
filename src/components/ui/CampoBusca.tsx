import { Search } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './CampoBusca.module.css';

interface CampoBuscaProps {
  rotulo: string;
  valor: string;
  className?: string;
  aoMudar: (valor: string) => void;
}

export function CampoBusca({ rotulo, valor, className, aoMudar }: CampoBuscaProps) {
  return (
    <label className={juntarClasses(styles.busca, className)}>
      <Search size={16} strokeWidth={2} aria-hidden="true" />
      <input
        role="searchbox"
        aria-label={rotulo}
        placeholder={rotulo}
        autoComplete="off"
        spellCheck={false}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
      />
    </label>
  );
}
