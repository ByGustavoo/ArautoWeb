import { CalendarDays } from 'lucide-react';
import { CalendarioDoPeriodo } from '@/components/indicadores/CalendarioDoPeriodo';
import { Botao } from '@/components/ui/Botao';
import { Ficha } from '@/components/ui/Ficha';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { descreverDatas, diasProntos, periodoAteHoje } from '@/regras/movimentoNoPeriodo';
import { PERIODOS_DO_REGISTRO, nomearPeriodo } from '@/regras/registroDeAcoes';
import type { PeriodoRequestDTO } from '@/types/dto/dashboard';
import styles from './FiltrosDoRegistro.module.css';

interface PeriodoDoRegistroProps {
  periodo: PeriodoRequestDTO;
  agora: string;
  aoMudar: (periodo: PeriodoRequestDTO) => void;
}

export function PeriodoDoRegistro({ periodo, agora, aoMudar }: PeriodoDoRegistroProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const dias = diasProntos(periodo, agora, PERIODOS_DO_REGISTRO);
  const nome = dias ? nomearPeriodo(dias) : descreverDatas(periodo);

  const mudar = (novo: PeriodoRequestDTO) => {
    fechar();
    aoMudar(novo);
    botao.current?.focus();
  };

  return (
    <div ref={area} className={styles.periodo} onBlur={aoSairDoFoco}>
      <Botao
        ref={botao}
        className={styles.botao}
        variante="secondary"
        icone={CalendarDays}
        aria-label={`Período: ${nome}`}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={alternar}
      >
        {nome}
      </Botao>
      {aberto ? (
        <CalendarioDoPeriodo
          painel={painel}
          periodo={periodo}
          agora={agora}
          aoMudar={mudar}
          topo={
            <div className={styles.prontos} role="group" aria-label="Períodos prontos">
              {PERIODOS_DO_REGISTRO.map((opcao) => (
                <Ficha
                  key={opcao}
                  rotulo={nomearPeriodo(opcao)}
                  marcada={opcao === dias}
                  aoClicar={() => mudar(periodoAteHoje(opcao, agora))}
                />
              ))}
            </div>
          }
        />
      ) : null}
    </div>
  );
}
