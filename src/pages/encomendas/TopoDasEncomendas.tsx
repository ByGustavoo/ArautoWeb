import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import { PackagePlus } from 'lucide-react';
import { Alternador } from '@/components/ui/Alternador';
import { Botao } from '@/components/ui/Botao';
import tela from '@/components/ui/TelaComDetalhe.module.css';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaEncomendas.module.css';

export type AbaDaLista = 'PENDENTES' | 'RETIRADAS';

interface TopoDasEncomendasProps {
  resumo?: string;
  total: ReactNode;
  aba: AbaDaLista;
  chegando: boolean;
  aoMudarAba: (aba: AbaDaLista) => void;
  aoAlternarChegada: () => void;
}

export const TopoDasEncomendas = forwardRef<HTMLButtonElement, TopoDasEncomendasProps>(function TopoDasEncomendas(
  { resumo, total, aba, chegando, aoMudarAba, aoAlternarChegada },
  botaoDaChegada,
) {
  return (
    <header className={tela.topo}>
      <h1>Encomendas</h1>
      <p className="visually-hidden" aria-live="polite">
        {resumo}
      </p>
      <div className={styles.acoes}>
        <Alternador
          rotulo="Situação das encomendas"
          opcoes={[
            { valor: 'PENDENTES', rotulo: 'Para retirar', total },
            { valor: 'RETIRADAS', rotulo: 'Já retiradas' },
          ]}
          valor={aba}
          aoMudar={aoMudarAba}
        />
        <Botao
          ref={botaoDaChegada}
          className={juntarClasses(styles.chegou, chegando && styles.aberta)}
          variante={chegando ? 'primary' : 'secondary'}
          tamanho="lg"
          icone={PackagePlus}
          aria-expanded={chegando}
          onClick={aoAlternarChegada}
        >
          Encomenda chegou
        </Botao>
      </div>
    </header>
  );
});
