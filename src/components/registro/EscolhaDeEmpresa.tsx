import { useId, useState } from 'react';
import { Check } from 'lucide-react';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import styles from './Registro.module.css';

const EMPRESAS = ['iFood', 'Rappi', 'Mercado Livre', 'Amazon', 'Correios'];

interface EscolhaDeEmpresaProps {
  empresa: string;
  aoMudar: (empresa: string) => void;
}

export function EscolhaDeEmpresa({ empresa, aoMudar }: EscolhaDeEmpresaProps) {
  const idRotulo = useId();
  const [digitando, setDigitando] = useState(false);
  const outra = digitando || (empresa !== '' && !EMPRESAS.includes(empresa));

  const alternar = (nome: string) => {
    setDigitando(false);
    aoMudar(!outra && empresa === nome ? '' : nome);
  };
  const alternarOutra = () => {
    setDigitando(!outra);
    aoMudar('');
  };

  return (
    <div className={styles.empresa} role="group" aria-labelledby={idRotulo}>
      <p className={styles.rotulo} id={idRotulo}>
        Empresa ou aplicativo <span>(opcional)</span>
      </p>
      <div className={styles.fichas}>
        {EMPRESAS.map((nome) => (
          <Ficha key={nome} rotulo={nome} marcada={!outra && empresa === nome} aoClicar={() => alternar(nome)} />
        ))}
        <Ficha rotulo="Outra" marcada={outra} aoClicar={alternarOutra} />
      </div>
      {outra ? (
        <CampoTexto
          rotulo="Nome da empresa"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          autoFocus={digitando}
          value={empresa}
          onChange={(evento) => {
            setDigitando(true);
            aoMudar(evento.target.value);
          }}
        />
      ) : null}
    </div>
  );
}

function Ficha({ rotulo, marcada, aoClicar }: { rotulo: string; marcada: boolean; aoClicar: () => void }) {
  return (
    <button type="button" className={styles.ficha} aria-pressed={marcada} onClick={aoClicar}>
      {marcada ? <Check size={15} strokeWidth={2} aria-hidden="true" /> : null}
      {rotulo}
    </button>
  );
}
