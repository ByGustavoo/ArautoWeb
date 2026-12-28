import { useId, useState } from 'react';
import { Check } from 'lucide-react';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import { CampoTexto } from './CampoTexto';
import styles from './EscolhaPorFichas.module.css';

interface EscolhaPorFichasProps {
  rotulo: string;
  rotuloDaOutra: string;
  opcoes: string[];
  valor: string;
  aoMudar: (valor: string) => void;
}

export function EscolhaPorFichas({ rotulo, rotuloDaOutra, opcoes, valor, aoMudar }: EscolhaPorFichasProps) {
  const idRotulo = useId();
  const [digitando, setDigitando] = useState(false);
  const outra = digitando || (valor !== '' && !opcoes.includes(valor));

  const alternar = (nome: string) => {
    setDigitando(false);
    aoMudar(!outra && valor === nome ? '' : nome);
  };
  const alternarOutra = () => {
    setDigitando(!outra);
    aoMudar('');
  };

  return (
    <div className={styles.grupo} role="group" aria-labelledby={idRotulo}>
      <p className={styles.rotulo} id={idRotulo}>
        {rotulo} <span>(opcional)</span>
      </p>
      <div className={styles.fichas}>
        {opcoes.map((nome) => (
          <Ficha key={nome} rotulo={nome} marcada={!outra && valor === nome} aoClicar={() => alternar(nome)} />
        ))}
        <Ficha rotulo="Outra" marcada={outra} aoClicar={alternarOutra} />
      </div>
      {outra ? (
        <CampoTexto
          rotulo={rotuloDaOutra}
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          autoFocus={digitando}
          value={valor}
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
