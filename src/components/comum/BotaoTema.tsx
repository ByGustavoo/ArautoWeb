import { Moon, Sun } from 'lucide-react';
import { useTema } from '@/providers/ProvedorTema';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './BotaoTema.module.css';

export function BotaoTema({ className }: { className?: string }) {
  const { tema, alternarTema } = useTema();
  const escuro = tema === 'dark';
  const Icone = escuro ? Sun : Moon;

  return (
    <button
      type="button"
      className={juntarClasses(styles.botao, className)}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      onClick={alternarTema}
    >
      <Icone size={20} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
