import { CalendarDays } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Ficha } from '@/components/ui/Ficha';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import {
  PERIODOS,
  descreverDatas,
  descreverDatasComAno,
  diasProntos,
  periodoAteHoje,
} from '@/regras/movimentoNoPeriodo';
import type { PeriodoRequestDTO } from '@/types/dto/dashboard';
import { juntarClasses } from '@/utils/juntarClasses';
import { CalendarioDoPeriodo } from './CalendarioDoPeriodo';
import styles from './EscolhaDePeriodo.module.css';

interface EscolhaDePeriodoProps {
  periodo: PeriodoRequestDTO;
  agora: string;
  emFichas?: boolean;
  aoMudar: (periodo: PeriodoRequestDTO) => void;
}

export function EscolhaDePeriodo({ periodo, agora, emFichas = false, aoMudar }: EscolhaDePeriodoProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const dias = diasProntos(periodo, agora);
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
        onClick={alternar}
      >
        {datas}
      </Botao>
      {aberto ? (
        <CalendarioDoPeriodo
          painel={painel}
          periodo={periodo}
          agora={agora}
          aoMudar={(novo) => {
            mudar(novo);
            botao.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}
