import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Calendario } from '@/components/ui/Calendario';
import { Ficha } from '@/components/ui/Ficha';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import {
  PERIODOS,
  contarDias,
  descreverDatas,
  descreverDatasComAno,
  diasProntos,
  marcarDia,
  periodoAteHoje,
  primeiroDiaDoHistorico,
} from '@/regras/movimentoNoPeriodo';
import type { EscolhaDoPeriodo } from '@/regras/movimentoNoPeriodo';
import type { PeriodoRequestDTO } from '@/types/dto/dashboard';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './EscolhaDePeriodo.module.css';

interface EscolhaDePeriodoProps {
  periodo: PeriodoRequestDTO;
  agora: string;
  emFichas?: boolean;
  aoMudar: (periodo: PeriodoRequestDTO) => void;
}

export function EscolhaDePeriodo({ periodo, agora, emFichas = false, aoMudar }: EscolhaDePeriodoProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const [escolha, setEscolha] = useState<EscolhaDoPeriodo>(periodo);
  const hoje = agora.slice(0, 10);
  const dias = diasProntos(periodo, agora);
  const { inicio, fim } = escolha;
  const datas = emFichas ? descreverDatasComAno(periodo) : descreverDatas(periodo);

  const mudar = (novo: PeriodoRequestDTO) => {
    fechar();
    aoMudar(novo);
  };

  return (
    <div ref={area} className={styles.periodo} role="group" aria-label="Período" onBlur={aoSairDoFoco}>
      {PERIODOS.map((opcao) => {
        const rotulo = `${opcao} dias`;
        const marcada = opcao === dias;
        const escolher = () => mudar(periodoAteHoje(opcao, agora));
        return emFichas ? (
          <Ficha key={opcao} rotulo={rotulo} marcada={marcada} aoClicar={escolher} />
        ) : (
          <Botao
            key={opcao}
            variante={marcada ? 'primary' : 'secondary'}
            tamanho="sm"
            aria-pressed={marcada}
            onClick={escolher}
          >
            {rotulo}
          </Botao>
        );
      })}
      <Botao
        ref={botao}
        className={juntarClasses(styles.datas, emFichas && !dias && styles.marcada)}
        variante={dias || emFichas ? 'secondary' : 'primary'}
        tamanho={emFichas ? 'md' : 'sm'}
        icone={CalendarDays}
        aria-label={`Escolher as datas: ${datas}`}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={() => {
          setEscolha(periodo);
          alternar();
        }}
      >
        {datas}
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
