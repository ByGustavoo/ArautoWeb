import { useId, useState } from 'react';
import { Pencil } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { TAMANHO_MAXIMO_DA_DESCRICAO, TIPOS_DE_VOLUME, tipoDoVolume } from '@/regras/encomendas';
import { comMaiuscula } from '@/utils/comMaiuscula';
import styles from './EscolhaDoTipo.module.css';
import { ICONES_DOS_VOLUMES } from './icones';

interface EscolhaDoTipoProps {
  valor: string;
  aoMudar: (valor: string) => void;
}

export function EscolhaDoTipo({ valor, aoMudar }: EscolhaDoTipoProps) {
  const idRotulo = useId();
  const [digitando, setDigitando] = useState(false);
  const marcado = digitando ? null : tipoDoVolume(valor);

  const alternar = (tipo: string) => {
    setDigitando(false);
    aoMudar(marcado === tipo ? '' : tipo);
  };
  const alternarOutro = () => {
    setDigitando(!digitando);
    aoMudar('');
  };

  return (
    <div className={styles.grupo} role="group" aria-labelledby={idRotulo}>
      <p className={styles.rotulo} id={idRotulo}>
        Como é <span>(opcional)</span>
      </p>
      <div className={styles.tipos}>
        {TIPOS_DE_VOLUME.map((tipo) => (
          <Tipo
            key={tipo}
            icone={ICONES_DOS_VOLUMES[tipo]}
            rotulo={comMaiuscula(tipo)}
            marcado={marcado === tipo}
            aoClicar={() => alternar(tipo)}
          />
        ))}
        <Tipo icone={Pencil} rotulo="Outro" marcado={digitando} aoClicar={alternarOutro} />
      </div>
      {digitando ? (
        <CampoTexto
          rotulo="Descreva a encomenda"
          placeholder="Rolo, buquê, caixa azul"
          maxLength={TAMANHO_MAXIMO_DA_DESCRICAO}
          autoComplete="off"
          autoFocus
          value={valor}
          onChange={(evento) => aoMudar(evento.target.value)}
        />
      ) : null}
    </div>
  );
}

interface TipoProps {
  icone: LucideIcon;
  rotulo: string;
  marcado: boolean;
  aoClicar: () => void;
}

function Tipo({ icone: Icone, rotulo, marcado, aoClicar }: TipoProps) {
  return (
    <button type="button" className={styles.tipo} aria-pressed={marcado} onClick={aoClicar}>
      <Icone size={22} strokeWidth={2} aria-hidden="true" />
      {rotulo}
    </button>
  );
}
