import { forwardRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import { ArrowBigUpDash, Eye, EyeOff } from 'lucide-react';
import { CampoTexto } from './CampoTexto';
import type { CampoTextoProps } from './CampoTexto';
import styles from './Campo.module.css';

type CampoSenhaProps = Omit<CampoTextoProps, 'type' | 'acao' | 'aviso'>;

export const CampoSenha = forwardRef<HTMLInputElement, CampoSenhaProps>(function CampoSenha(props, ref) {
  const [visivel, setVisivel] = useState(false);
  const [maiusculasLigadas, setMaiusculasLigadas] = useState(false);
  const conferirMaiusculas = (evento: KeyboardEvent<HTMLInputElement> | MouseEvent<HTMLInputElement>) =>
    setMaiusculasLigadas(evento.getModifierState('CapsLock'));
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
      aviso={
        maiusculasLigadas ? (
          <p className={styles.maiusculas} role="status">
            <ArrowBigUpDash size={16} strokeWidth={2} aria-hidden="true" />
            Caps Lock está ligado
          </p>
        ) : null
      }
      onKeyDown={conferirMaiusculas}
      onKeyUp={conferirMaiusculas}
      onClick={conferirMaiusculas}
      onBlur={() => setMaiusculasLigadas(false)}
      {...props}
    />
  );
});
