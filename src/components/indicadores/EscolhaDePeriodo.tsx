import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Calendario } from '@/components/ui/Calendario';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import {
  PERIODOS,
  contarDias,
  descreverDatas,
  diasProntos,
  marcarDia,
  periodoAteHoje,
  primeiroDiaDoHistorico,
} from '@/regras/movimentoNoPeriodo';
import type { EscolhaDoPeriodo } from '@/regras/movimentoNoPeriodo';
import type { PeriodoRequestDTO } from '@/types/dto/dashboard';
import styles from './EscolhaDePeriodo.module.css';

interface EscolhaDePeriodoProps {
  periodo: PeriodoRequestDTO;
  agora: string;
  aoMudar: (periodo: PeriodoRequestDTO) => void;
}

export function EscolhaDePeriodo({ periodo, agora, aoMudar }: EscolhaDePeriodoProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const [escolha, setEscolha] = useState<EscolhaDoPeriodo>(periodo);
  const hoje = agora.slice(0, 10);
  const dias = diasProntos(periodo, agora);
  const { inicio, fim } = escolha;

  const mudar = (novo: PeriodoRequestDTO) => {
    fechar();
    aoMudar(novo);
  };

  return (
    <div ref={area} className={styles.periodo} role="group" aria-label="Período" onBlur={aoSairDoFoco}>
      {PERIODOS.map((opcao) => (
        <Botao
          key={opcao}
          variante={opcao === dias ? 'primary' : 'secondary'}
          tamanho="sm"
          aria-pressed={opcao === dias}
          onClick={() => mudar(periodoAteHoje(opcao, agora))}
        >
          {opcao} dias
        </Botao>
      ))}
      <Botao
        ref={botao}
        className={styles.datas}
        variante={dias ? 'secondary' : 'primary'}
        tamanho="sm"
        icone={CalendarDays}
        aria-label={`Escolher as datas: ${descreverDatas(periodo)}`}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={() => {
          setEscolha(periodo);
          alternar();
        }}
      >
        {descreverDatas(periodo)}
      </Botao>
      {aberto ? (
        <Calendario
          painel={painel}
          rotulo="Escolher o período"
          dia={periodo.fim}
          periodo={escolha}
          primeiroDia={primeiroDiaDoHistorico(agora)}
          ultimoDia={hoje}
          hoje={hoje}
          aoEscolher={(dia) => setEscolha((atual) => marcarDia(atual, dia))}
          rodape={
            <>
              <p className={styles.escolha} aria-live="polite">
                <strong>{descreverDatas(escolha)}</strong>
                {fim ? contarDias({ inicio, fim }) : 'Escolha o último dia'}
              </p>
              <Botao
                tamanho="sm"
                disabled={!fim}
                onClick={() => {
                  if (!fim) return;
                  mudar({ inicio, fim });
                  botao.current?.focus();
                }}
              >
                Ver período
              </Botao>
            </>
          }
        />
      ) : null}
    </div>
  );
}
