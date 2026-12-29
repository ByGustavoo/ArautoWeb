import { useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Botao } from '@/components/ui/Botao';
import { Calendario } from '@/components/ui/Calendario';
import { contarDias, descreverDatas, marcarDia, primeiroDiaDoHistorico } from '@/regras/movimentoNoPeriodo';
import type { EscolhaDoPeriodo } from '@/regras/movimentoNoPeriodo';
import type { PeriodoRequestDTO } from '@/types/dto/dashboard';
import styles from './CalendarioDoPeriodo.module.css';

interface CalendarioDoPeriodoProps {
  painel: RefObject<HTMLDivElement>;
  periodo: PeriodoRequestDTO;
  agora: string;
  topo?: ReactNode;
  aoMudar: (periodo: PeriodoRequestDTO) => void;
}

export function CalendarioDoPeriodo({ painel, periodo, agora, topo, aoMudar }: CalendarioDoPeriodoProps) {
  const [escolha, setEscolha] = useState<EscolhaDoPeriodo>(periodo);
  const { inicio, fim } = escolha;
  const hoje = agora.slice(0, 10);

  return (
    <Calendario
      painel={painel}
      rotulo="Escolher o período"
      dia={periodo.fim}
      periodo={escolha}
      primeiroDia={primeiroDiaDoHistorico(agora)}
      ultimoDia={hoje}
      hoje={hoje}
      topo={topo}
      aoEscolher={(dia) => setEscolha((atual) => marcarDia(atual, dia))}
      rodape={
        <>
          <p className={styles.escolha} aria-live="polite">
            <strong>{descreverDatas(escolha)}</strong>
            {fim ? contarDias({ inicio, fim }) : 'Escolha o último dia'}
          </p>
          <Botao tamanho="sm" disabled={!fim} onClick={() => fim && aoMudar({ inicio, fim })}>
            Ver período
          </Botao>
        </>
      }
    />
  );
}
