import { useState } from 'react';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './QuemE.module.css';

const PESSOAS_NA_LISTA = 5;

interface EsperadosProps {
  autorizacoes: AutorizacaoResponseDTO[];
  aoEscolher: (idAutorizacao: number) => Promise<void>;
}

export function Esperados({ autorizacoes, aoEscolher }: EsperadosProps) {
  const [abrindo, setAbrindo] = useState<number | null>(null);
  const sobram = autorizacoes.length - PESSOAS_NA_LISTA;

  const escolher = async (id: number) => {
    setAbrindo(id);
    await aoEscolher(id);
    setAbrindo(null);
  };

  return (
    <div className={styles.esperados}>
      <h3>Está nesta lista? Já tem autorização</h3>
      {autorizacoes.length === 0 ? (
        <AvisoDaLista titulo="Ninguém é esperado hoje" texto="Escreva o nome de quem chegou." />
      ) : (
        <ul>
          {autorizacoes.slice(0, PESSOAS_NA_LISTA).map(({ id, nome, unidade, validade }) => (
            <li key={id}>
              <span className={styles.pessoa}>
                <strong>{nome}</strong>
                <span>
                  {formatarUnidade(unidade)}, {descreverValidade(validade, AGORA_FICTICIO)}
                </span>
              </span>
              <Botao
                variante="secondary"
                className={styles.ehEsta}
                aria-label={`É esta pessoa: ${nome}`}
                carregando={abrindo === id}
                onClick={() => escolher(id)}
              >
                É esta pessoa
              </Botao>
            </li>
          ))}
        </ul>
      )}
      {sobram > 0 ? (
        <p className={styles.sobram}>
          {sobram === 1 ? 'Tem mais 1 pessoa.' : `Tem mais ${sobram} pessoas.`} Escreva o nome para achar.
        </p>
      ) : null}
    </div>
  );
}
