import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Campo.module.css';
import { ErroDoCampo } from './ErroDoCampo';

export interface CampoTextoProps extends InputHTMLAttributes<HTMLInputElement> {
  rotulo: string;
  opcional?: boolean;
  erro?: string;
  dica?: string;
  invalido?: boolean;
  tamanho?: 'md' | 'lg' | 'xl';
  icone?: LucideIcon;
  acao?: ReactNode;
  aviso?: ReactNode;
}

export const CampoTexto = forwardRef<HTMLInputElement, CampoTextoProps>(function CampoTexto(
  {
    rotulo,
    opcional = false,
    erro,
    dica,
    invalido = false,
    tamanho = 'md',
    icone: Icone,
    acao,
    aviso,
    className,
    id,
    ...rest
  },
  ref,
) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idErro = `${idCampo}-erro`;
  const idDica = `${idCampo}-dica`;
  const comErro = invalido || Boolean(erro);
  const descricoes = [erro && idErro, dica && idDica].filter(Boolean).join(' ');

  return (
    <div className={juntarClasses(styles.campo, className)}>
      <div className={styles.topo}>
        <label className={styles.rotulo} htmlFor={idCampo}>
          {rotulo}
          {opcional ? <span className={styles.opcional}> (opcional)</span> : null}
        </label>
        {dica ? (
          <p className={styles.dica} id={idDica}>
            {dica}
          </p>
        ) : null}
      </div>
      <div
        className={juntarClasses(
          styles.controle,
          tamanho === 'lg' && styles.grande,
          tamanho === 'xl' && styles.enorme,
          comErro && styles.comErro,
        )}
      >
        {Icone ? <Icone className={styles.icone} size={19} strokeWidth={2} aria-hidden="true" /> : null}
        <input
          ref={ref}
          id={idCampo}
          className={styles.entrada}
          aria-invalid={comErro || undefined}
          aria-describedby={descricoes || undefined}
          {...rest}
        />
        {acao}
      </div>
      {erro ? <ErroDoCampo id={idErro}>{erro}</ErroDoCampo> : null}
      {aviso}
    </div>
  );
});
