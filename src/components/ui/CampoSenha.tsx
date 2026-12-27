import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { CampoTexto } from './CampoTexto';
import type { CampoTextoProps } from './CampoTexto';
import styles from './Campo.module.css';

type CampoSenhaProps = Omit<CampoTextoProps, 'type' | 'acao'>;

export const CampoSenha = forwardRef<HTMLInputElement, CampoSenhaProps>(function CampoSenha(props, ref) {
  const [visivel, setVisivel] = useState(false);
  const Icone = visivel ? EyeOff : Eye;

  return (
    <CampoTexto
      ref={ref}
      type={visivel ? 'text' : 'password'}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      acao={
        <button
          type="button"
          className={styles.acao}
          aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setVisivel((atual) => !atual)}
        >
          <Icone size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      }
      {...props}
    />
  );
});
