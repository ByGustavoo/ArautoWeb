import { Moon, Sun } from 'lucide-react';
import { useTema } from '@/providers/ProvedorTema';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './BotaoTema.module.css';

interface BotaoTemaProps {
  className?: string;
  aoTrocar?: (botao: HTMLElement, trocar: () => void) => void;
}

export function BotaoTema({ className, aoTrocar }: BotaoTemaProps) {
  const { tema, alternarTema } = useTema();
  const escuro = tema === 'dark';
  const Icone = escuro ? Sun : Moon;

  return (
    <button
      type="button"
      className={juntarClasses(styles.botao, className)}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      onClick={(evento) => (aoTrocar ? aoTrocar(evento.currentTarget, alternarTema) : alternarTema())}
    >
      <Icone size={20} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
