import { useState } from 'react';
import type { FormEvent } from 'react';
import { Ban } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { TAMANHO_MAXIMO_DO_MOTIVO } from '@/regras/validacaoEntrada';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Cracha.module.css';

interface EntradaNegadaProps {
  enviando: boolean;
  aoNegar: (motivo: string | null) => void;
  aoVoltar?: () => void;
  semTitulo?: boolean;
}

export function EntradaNegada({ enviando, aoNegar, aoVoltar, semTitulo = !aoVoltar }: EntradaNegadaProps) {
  const [motivo, setMotivo] = useState('');

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    if (!enviando) aoNegar(motivo.trim() || null);
  };

  return (
    <form className={juntarClasses(styles.acao, semTitulo && styles.acaoInterna)} onSubmit={enviar}>
      {semTitulo ? null : <h2>Não pode entrar</h2>}
      <CampoTexto
        rotulo="O que aconteceu agora"
        opcional
        placeholder={aoVoltar ? 'Ex.: o morador não reconheceu' : 'Ex.: insistiu em entrar'}
        maxLength={TAMANHO_MAXIMO_DO_MOTIVO}
        autoComplete="off"
        autoFocus={Boolean(aoVoltar)}
        value={motivo}
        onChange={(evento) => setMotivo(evento.target.value)}
      />
      <div className={styles.botoes}>
        <Botao type="submit" variante="danger" tamanho="lg" icone={Ban} carregando={enviando}>
          Registrar que não entrou
        </Botao>
        {aoVoltar ? (
          <Botao variante="secondary" tamanho="lg" onClick={aoVoltar}>
            Voltar
          </Botao>
        ) : null}
      </div>
    </form>
  );
}
