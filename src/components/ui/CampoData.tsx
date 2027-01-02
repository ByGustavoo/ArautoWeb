import { CalendarDays } from 'lucide-react';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { formatarData } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { Calendario } from './Calendario';
import campo from './Campo.module.css';
import { ErroDoCampo } from './ErroDoCampo';
import styles from './CampoData.module.css';

interface CampoDataProps {
  id: string;
  rotulo: string;
  valor: string | null;
  primeiroDia: string;
  ultimoDia: string;
  hoje: string;
  erro?: string;
  calendarioAEsquerda?: boolean;
  aoMudar: (dia: string) => void;
}

export function CampoData({
  id,
  rotulo,
  valor,
  primeiroDia,
  ultimoDia,
  hoje,
  erro,
  calendarioAEsquerda = false,
  aoMudar,
}: CampoDataProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const idRotulo = `${id}-rotulo`;
  const idErro = `${id}-erro`;

  return (
    <div ref={area} className={campo.campo} onBlur={aoSairDoFoco}>
      <div className={campo.topo}>
        <span className={campo.rotulo} id={idRotulo}>
          {rotulo}
        </span>
      </div>
      <div className={styles.area}>
        <button
          ref={botao}
          id={id}
          type="button"
          className={juntarClasses(campo.controle, styles.botao, erro && campo.comErro)}
          aria-haspopup="dialog"
          aria-expanded={aberto}
          aria-labelledby={`${idRotulo} ${id}`}
          aria-describedby={erro ? idErro : undefined}
          onClick={alternar}
        >
          <span className={valor ? undefined : styles.vazio}>{valor ? formatarData(valor) : 'Escolha'}</span>
          <CalendarDays size={18} strokeWidth={2} aria-hidden="true" />
        </button>
        {aberto ? (
          <Calendario
            painel={painel}
            rotulo={rotulo}
            dia={valor}
            primeiroDia={primeiroDia}
            ultimoDia={ultimoDia}
            hoje={hoje}
            lado={calendarioAEsquerda ? 'esquerda' : 'direita'}
            aoEscolher={(dia) => {
              aoMudar(dia);
              fechar();
              botao.current?.focus();
            }}
          />
        ) : null}
      </div>
      {erro ? <ErroDoCampo id={idErro}>{erro}</ErroDoCampo> : null}
    </div>
  );
}
