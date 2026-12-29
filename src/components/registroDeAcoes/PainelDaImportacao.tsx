import { useEffect, useRef } from 'react';
import { FileSpreadsheet, X } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { contarMudancas } from '@/regras/registroDeAcoes';
import type { AcaoResponseDTO } from '@/types/dto/registroDeAcoes';
import { formatarMomento } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './Registro.module.css';

interface PainelDaImportacaoProps {
  por: string;
  em: string;
  importacao: NonNullable<AcaoResponseDTO['importacao']>;
  agora: string;
  aoFechar: () => void;
}

export function PainelDaImportacao({ por, em, importacao, agora, aoFechar }: PainelDaImportacaoProps) {
  const painel = useRef<HTMLElement>(null);
  const { arquivo, mudancas } = importacao;

  useEffect(() => {
    painel.current?.focus({ preventScroll: true });
    painel.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  return (
    <section
      ref={painel}
      className={styles.painel}
      aria-label={`Mudanças de ${arquivo}`}
      tabIndex={-1}
      onKeyDown={(evento) => evento.key === 'Escape' && aoFechar()}
    >
      <header className={styles.topoDoPainel}>
        <FileSpreadsheet size={26} strokeWidth={2} aria-hidden="true" />
        <div>
          <h2>
            {contarMudancas(mudancas.length)} {mudancas.length === 1 ? 'importada' : 'importadas'}
          </h2>
          <p>{arquivo}</p>
          <p>
            {por}, {formatarMomento(em, agora)}
          </p>
        </div>
        <Botao variante="ghost" tamanho="sm" icone={X} aria-label="Fechar as mudanças" onClick={aoFechar} />
      </header>
      <ul className={styles.mudancas}>
        {mudancas.map(({ linha, nome, unidade, mudanca }) => (
          <li key={linha}>
            <div>
              <strong>{nome}</strong>
              <span>{mudanca}</span>
            </div>
            <span className={styles.unidade}>{formatarUnidade(unidade)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
