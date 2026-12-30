import { forwardRef } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { iniciais } from '@/utils/iniciais';
import styles from './BotaoDaPessoa.module.css';

interface BotaoDaPessoaProps {
  nome: string;
  escolhida: boolean;
  aoClicar: () => void;
}

export const BotaoDaPessoa = forwardRef<HTMLButtonElement, BotaoDaPessoaProps>(function BotaoDaPessoa(
  { nome, escolhida, aoClicar },
  ref,
) {
  const Icone = escolhida ? Check : ChevronRight;
  return (
    <button ref={ref} type="button" className={styles.pessoa} data-escolhida={escolhida || undefined} onClick={aoClicar}>
      <span className={styles.iniciais} aria-hidden="true">
        {iniciais(nome)}
      </span>
      <span className={styles.nome}>{nome}</span>
      <Icone size={24} strokeWidth={2} aria-hidden="true" />
    </button>
  );
});
