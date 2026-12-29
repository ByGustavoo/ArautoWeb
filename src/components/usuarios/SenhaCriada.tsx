import { useEffect, useRef, useState } from 'react';
import { Check, CircleCheck, Copy } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { primeiroNome } from '@/regras/passagemDeTurno';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Usuarios.module.css';

const TEMPO_DO_AVISO_MS = 2500;

type Copia = 'COPIADA' | 'FALHOU' | null;

export function SenhaCriada({ usuario: { nome, usuario }, senha }: { usuario: UsuarioResponseDTO; senha: string }) {
  const faixa = useRef<HTMLDivElement>(null);
  const [copia, setCopia] = useState<Copia>(null);

  useEffect(() => {
    faixa.current?.focus({ preventScroll: true });
    faixa.current?.scrollIntoView({ block: 'nearest' });
  }, [senha]);

  useEffect(() => {
    if (copia !== 'COPIADA') return;
    const espera = setTimeout(() => setCopia(null), TEMPO_DO_AVISO_MS);
    return () => clearTimeout(espera);
  }, [copia]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(senha);
      setCopia('COPIADA');
    } catch {
      setCopia('FALHOU');
    }
  };

  return (
    <div ref={faixa} className={juntarClasses(styles.faixa, styles.positiva)} role="status" tabIndex={-1}>
      <CircleCheck size={22} strokeWidth={2} aria-hidden="true" />
      <div className={styles.textoDaFaixa}>
        <strong>{primeiroNome(nome)} já pode entrar com esta senha</strong>
        <p className={styles.senha}>{senha}</p>
        <p>
          Usuário <b>{usuario}</b>.{' '}
          {copia === 'FALHOU'
            ? 'Não foi possível copiar: anote a senha, ela não aparece de novo.'
            : 'Entregue agora: a senha não aparece de novo.'}
        </p>
      </div>
      <Botao variante="secondary" icone={copia === 'COPIADA' ? Check : Copy} onClick={copiar}>
        {copia === 'COPIADA' ? 'Senha copiada' : 'Copiar senha'}
      </Botao>
    </div>
  );
}
