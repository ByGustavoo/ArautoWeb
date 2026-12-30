import { useId, useState } from 'react';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import { juntarClasses } from '@/utils/juntarClasses';
import { CampoTexto } from './CampoTexto';
import { ErroDoCampo } from './ErroDoCampo';
import { Ficha } from './Ficha';
import styles from './EscolhaPorFichas.module.css';

interface EscolhaPorFichasProps {
  rotulo: string;
  rotuloDaOutra: string;
  opcoes: string[];
  valor: string;
  id?: string;
  opcional?: boolean;
  erro?: string;
  grande?: boolean;
  aoMudar: (valor: string) => void;
}

export function EscolhaPorFichas({
  rotulo,
  rotuloDaOutra,
  opcoes,
  valor,
  id,
  opcional = true,
  erro,
  grande = false,
  aoMudar,
}: EscolhaPorFichasProps) {
  const idRotulo = useId();
  const [digitando, setDigitando] = useState(false);
  const idErro = `${idRotulo}-erro`;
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
    <div
      id={id}
      className={juntarClasses(styles.grupo, grande && styles.grande)}
      role="group"
      aria-labelledby={idRotulo}
      aria-describedby={erro && !outra ? idErro : undefined}
    >
      <p className={styles.rotulo} id={idRotulo}>
        {rotulo} {opcional ? <span>(opcional)</span> : null}
      </p>
      <div className={styles.fichas}>
        {opcoes.map((nome) => (
          <Ficha key={nome} rotulo={nome} marcada={!outra && valor === nome} aoClicar={() => alternar(nome)} />
        ))}
        <Ficha rotulo="Outra" marcada={outra} aoClicar={alternarOutra} />
      </div>
      {erro && !outra ? <ErroDoCampo id={idErro}>{erro}</ErroDoCampo> : null}
      {outra ? (
        <CampoTexto
          rotulo={rotuloDaOutra}
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          tamanho={grande ? 'xl' : 'md'}
          autoFocus={digitando}
          erro={erro}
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
