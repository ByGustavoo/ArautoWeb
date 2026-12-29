import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Campo.module.css';

export interface CampoTextoProps extends InputHTMLAttributes<HTMLInputElement> {
  rotulo: string;
  opcional?: boolean;
  erro?: string;
  dica?: string;
  invalido?: boolean;
  tamanho?: 'md' | 'lg';
  acao?: ReactNode;
}

export const CampoTexto = forwardRef<HTMLInputElement, CampoTextoProps>(function CampoTexto(
  { rotulo, opcional = false, erro, dica, invalido = false, tamanho = 'md', acao, className, id, ...rest },
  ref,
) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idErro = `${idCampo}-erro`;
  const idDica = `${idCampo}-dica`;
  const comErro = invalido || Boolean(erro);

  return (
    <div className={juntarClasses(styles.campo, className)}>
      <div className={styles.topo}>
        <label className={styles.rotulo} htmlFor={idCampo}>
          {rotulo}
          {opcional ? <span className={styles.opcional}> (opcional)</span> : null}
        </label>
        {erro ? (
          <p className={styles.erro} id={idErro}>
            <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
            {erro}
          </p>
        ) : dica ? (
          <p className={styles.dica} id={idDica}>
            {dica}
          </p>
        ) : null}
      </div>
      <div className={juntarClasses(styles.controle, tamanho === 'lg' && styles.grande, comErro && styles.comErro)}>
        <input
          ref={ref}
          id={idCampo}
          className={styles.entrada}
          aria-invalid={comErro || undefined}
          aria-describedby={erro ? idErro : dica ? idDica : undefined}
          {...rest}
        />
        {acao}
      </div>
    </div>
  );
});
