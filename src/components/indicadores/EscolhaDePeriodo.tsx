import { CalendarDays } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Ficha } from '@/components/ui/Ficha';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import {
  PERIODOS,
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
  aoMudar: (periodo: PeriodoRequestDTO) => void;
}

export function EscolhaDePeriodo({ periodo, agora, aoMudar }: EscolhaDePeriodoProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const dias = diasProntos(periodo, agora);
  const datas = descreverDatasComAno(periodo);

  const mudar = (novo: PeriodoRequestDTO) => {
    fechar();
    aoMudar(novo);
  };

  return (
    <div ref={area} className={styles.periodo} role="group" aria-label="Período" onBlur={aoSairDoFoco}>
      {PERIODOS.map((opcao) => (
        <Ficha
          key={opcao}
          rotulo={`${opcao} dias`}
          marcada={opcao === dias}
          aoClicar={() => mudar(periodoAteHoje(opcao, agora))}
        />
      ))}
      <Botao
        ref={botao}
        className={juntarClasses(styles.datas, !dias && styles.marcada)}
        variante="secondary"
        icone={CalendarDays}
        aria-label={`Escolher as datas: ${datas}`}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={alternar}
      >
        <span key={datas} className={styles.texto}>
          {datas}
        </span>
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
