import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import { SimboloMarca } from '@/components/comum/SimboloMarca';
import { NOME_APLICACAO } from '@/constants/aplicacao';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './MarcaDoMenu.module.css';

interface MarcaDoMenuProps {
  condominio: ReactNode;
  classeDoTexto?: string;
  recebeALogoDoLogin?: boolean;
}

export const MarcaDoMenu = forwardRef<HTMLSpanElement, MarcaDoMenuProps>(function MarcaDoMenu(
  { condominio, classeDoTexto, recebeALogoDoLogin = false },
  ref,
) {
  return (
    <>
      <span className={styles.simbolo}>
        <SimboloMarca tamanho={25} emFundoEscuro className={recebeALogoDoLogin ? 'marca-em-transicao' : undefined} />
      </span>
      <span className={juntarClasses(styles.texto, classeDoTexto)}>
        <span className={styles.nome}>{NOME_APLICACAO}</span>
        <span ref={ref} className={styles.condominio}>
          {condominio}
        </span>
      </span>
    </>
  );
});
