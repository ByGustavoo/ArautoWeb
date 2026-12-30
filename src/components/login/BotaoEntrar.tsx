import { ArrowRight } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './BotaoEntrar.module.css';

export type FaseDoBotao = 'pronto' | 'conferindo' | 'liberado';

interface BotaoEntrarProps {
  fase: FaseDoBotao;
  rotulo: string;
  rotuloConferindo: string;
  className?: string;
  bloqueado?: boolean;
}

export function BotaoEntrar({ fase, rotulo, rotuloConferindo, className, bloqueado = false }: BotaoEntrarProps) {
  return (
    <Botao
      type="submit"
      tamanho="lg"
      icone={fase === 'pronto' && !bloqueado ? ArrowRight : undefined}
      iconeNoFim
      larguraTotal
      className={juntarClasses(styles.botao, className)}
      carregando={fase === 'conferindo'}
      disabled={bloqueado}
      data-fase={fase}
    >
      {fase === 'liberado' ? (
        <>
          <svg className={styles.visto} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          Entrada liberada
        </>
      ) : fase === 'conferindo' ? (
        <span className="visually-hidden">{rotuloConferindo}</span>
      ) : (
        rotulo
      )}
    </Botao>
  );
}
