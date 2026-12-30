import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { X } from 'lucide-react';
import { ErroDoCampo } from '@/components/ui/ErroDoCampo';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Entrada.module.css';

interface CampoDaPreparacaoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'placeholder'> {
  rotulo: string;
  exemplo: string;
  erro: string | null;
  rotuloDoX: string;
  aoMudar: (valor: string) => void;
  aoTocarNoX?: () => void;
}

export const CampoDaPreparacao = forwardRef<HTMLInputElement, CampoDaPreparacaoProps>(function CampoDaPreparacao(
  { rotulo, exemplo, erro, rotuloDoX, aoMudar, aoTocarNoX, ...rest },
  ref,
) {
  const idDoErro = useId();

  return (
    <div className={styles.item}>
      <div className={juntarClasses(styles.campo, erro && styles.comErro)}>
        <input
          ref={ref}
          aria-label={rotulo}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idDoErro : undefined}
          placeholder={exemplo}
          autoComplete="off"
          spellCheck={false}
          onChange={(evento) => aoMudar(evento.target.value)}
          {...rest}
        />
        {aoTocarNoX ? (
          <button type="button" className={styles.apagar} aria-label={rotuloDoX} onClick={aoTocarNoX}>
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {erro ? <ErroDoCampo id={idDoErro}>{erro}</ErroDoCampo> : null}
    </div>
  );
});
