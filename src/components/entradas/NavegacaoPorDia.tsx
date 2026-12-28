import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Calendario } from '@/components/ui/Calendario';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { nomearDiaDasEntradas } from '@/regras/entradas';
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

  const mudar = (novo: string) => {
    fechar();
    aoMudar(novo);
  };

  return (
    <div ref={area} className={styles.dias} role="group" aria-label="Dia das entradas" onBlur={aoSairDoFoco}>
      <Botao
        className={styles.seta}
        variante="secondary"
        icone={ChevronLeft}
        aria-label="Dia anterior"
        disabled={primeiroDia !== null && dia <= primeiroDia}
        onClick={() => mudar(somarDias(dia, -1))}
      />
      <Botao
        ref={botao}
        className={styles.dia}
        variante="secondary"
        icone={CalendarDays}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={alternar}
      >
        {nomearDiaDasEntradas(dia, hoje)}
      </Botao>
      <Botao
        className={styles.seta}
        variante="secondary"
        icone={ChevronRight}
        aria-label="Dia seguinte"
        disabled={dia >= hoje}
        onClick={() => mudar(somarDias(dia, 1))}
      />
      {aberto ? (
        <Calendario
          painel={painel}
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
