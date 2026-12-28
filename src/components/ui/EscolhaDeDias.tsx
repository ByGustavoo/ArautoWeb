import { useId } from 'react';
import { CircleAlert } from 'lucide-react';
import campo from './Campo.module.css';
import styles from './EscolhaDeDias.module.css';

const DIAS = [
  { curto: 'Dom', nome: 'Domingo' },
  { curto: 'Seg', nome: 'Segunda' },
  { curto: 'Ter', nome: 'Terça' },
  { curto: 'Qua', nome: 'Quarta' },
  { curto: 'Qui', nome: 'Quinta' },
  { curto: 'Sex', nome: 'Sexta' },
  { curto: 'Sáb', nome: 'Sábado' },
];

interface EscolhaDeDiasProps {
  id: string;
  rotulo: string;
  dias: number[];
  erro?: string;
  aoMudar: (dias: number[]) => void;
}

export function EscolhaDeDias({ id, rotulo, dias, erro, aoMudar }: EscolhaDeDiasProps) {
  const idRotulo = useId();
  const idErro = useId();
  const alternar = (dia: number) =>
    aoMudar(dias.includes(dia) ? dias.filter((marcado) => marcado !== dia) : [...dias, dia].sort());

  return (
    <div className={campo.campo} role="group" aria-labelledby={idRotulo} aria-describedby={erro ? idErro : undefined}>
      <div className={campo.topo}>
        <span className={campo.rotulo} id={idRotulo}>
          {rotulo}
        </span>
        {erro ? (
          <p className={campo.erro} id={idErro}>
            <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
            {erro}
          </p>
        ) : null}
      </div>
      <div className={styles.dias}>
        {DIAS.map(({ curto, nome }, dia) => (
          <button
            key={nome}
            id={dia === 0 ? id : undefined}
            type="button"
            className={styles.dia}
            aria-label={nome}
            aria-pressed={dias.includes(dia)}
            onClick={() => alternar(dia)}
          >
            {curto}
          </button>
        ))}
      </div>
    </div>
  );
}
