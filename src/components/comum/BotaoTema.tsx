import { Moon, Sun } from 'lucide-react';
import { useTema } from '@/providers/ProvedorTema';
import { espalharTema } from '@/utils/espalharTema';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './BotaoTema.module.css';

interface BotaoTemaProps {
  className?: string;
  compacto?: boolean;
}

export function BotaoTema({ className, compacto = false }: BotaoTemaProps) {
  const { tema, alternarTema } = useTema();
  const escuro = tema === 'dark';
  const Icone = escuro ? Sun : Moon;

  return (
    <button
      type="button"
      className={juntarClasses(styles.botao, compacto && styles.compacto, className)}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      onClick={(evento) => espalharTema(evento.currentTarget, alternarTema)}
    >
      <Icone size={compacto ? 18 : 20} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
