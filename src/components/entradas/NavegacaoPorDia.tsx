import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Calendario } from '@/components/ui/Calendario';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { separarDiaDasEntradas } from '@/regras/entradas';
import { formatarDiaMes, somarDias } from '@/utils/datas';
import styles from './NavegacaoPorDia.module.css';

interface NavegacaoPorDiaProps {
  dia: string;
  hoje: string;
  primeiroDia: string | null;
  aoMudar: (dia: string) => void;
}

export function NavegacaoPorDia({ dia, hoje, primeiroDia, aoMudar }: NavegacaoPorDiaProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const { relativo, semana, data } = separarDiaDasEntradas(dia, hoje);

  const mudar = (novo: string) => {
    fechar();
    aoMudar(novo);
  };

  return (
    <div ref={area} className={styles.dias} role="group" aria-label="Dia das entradas" onBlur={aoSairDoFoco}>
      <button
        type="button"
        className={styles.seta}
        aria-label="Dia anterior"
        disabled={primeiroDia !== null && dia <= primeiroDia}
        onClick={() => mudar(somarDias(dia, -1))}
      >
        <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      <button
        ref={botao}
        type="button"
        className={styles.dia}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={alternar}
      >
        <CalendarDays size={18} strokeWidth={2} aria-hidden="true" />
        <span className={styles.data}>
          {relativo ? (
            <>
              <strong>{relativo}</strong>{' '}
              <span>
                <span className={styles.semana}>{semana}, </span>
                {data}
              </span>
            </>
          ) : (
            <strong>
              {semana}, {data}
            </strong>
          )}
        </span>
        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.seta}
        aria-label="Dia seguinte"
        disabled={dia >= hoje}
        onClick={() => mudar(somarDias(dia, 1))}
      >
        <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      {aberto ? (
        <Calendario
          painel={painel}
          lado="centro"
          dia={dia}
          primeiroDia={primeiroDia}
          ultimoDia={hoje}
          hoje={hoje}
          nota={primeiroDia ? `Há registros desde ${formatarDiaMes(primeiroDia)}.` : undefined}
          aoEscolher={(novo) => {
            mudar(novo);
            botao.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}
