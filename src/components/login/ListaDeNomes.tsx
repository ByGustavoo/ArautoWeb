import { useEffect, useRef } from 'react';
import type { Dispatch, KeyboardEvent, SetStateAction } from 'react';
import { Plus } from 'lucide-react';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { juntarClasses } from '@/utils/juntarClasses';
import { CampoDaPreparacao } from './CampoDaPreparacao';
import styles from './Entrada.module.css';

export interface NomeDaLista {
  id: number;
  nome: string;
  conferir: boolean;
}

let ultimoId = 0;

export function nomeVazio(): NomeDaLista {
  ultimoId += 1;
  return { id: ultimoId, nome: '', conferir: false };
}

interface ListaDeNomesProps {
  cargo: string;
  emColunas: boolean;
  pessoas: NomeDaLista[];
  erros: (string | null)[];
  mostrarErros: boolean;
  aoMudar: Dispatch<SetStateAction<NomeDaLista[]>>;
  aoTerminar: () => void;
}

export function ListaDeNomes({ cargo, emColunas, pessoas, erros, mostrarErros, aoMudar, aoTerminar }: ListaDeNomesProps) {
  const campos = useRef(new Map<number, HTMLInputElement>());
  const aFocar = useRef(pessoas[0]?.id ?? null);

  useEffect(() => {
    if (aFocar.current === null) return;
    campos.current.get(aFocar.current)?.focus();
    aFocar.current = null;
  }, [pessoas]);

  const mudar = (id: number, mudanca: Partial<NomeDaLista>) =>
    aoMudar((atuais) => atuais.map((pessoa) => (pessoa.id === id ? { ...pessoa, ...mudanca } : pessoa)));

  const colocarOutro = () => {
    const vazio = pessoas.find(({ nome }) => !nome.trim());
    if (vazio) {
      campos.current.get(vazio.id)?.focus();
      return;
    }
    const nova = nomeVazio();
    aFocar.current = nova.id;
    aoMudar((atuais) => [...atuais, nova]);
  };

  const tirar = (indice: number) => {
    const { id } = pessoas[indice] as NomeDaLista;
    const vizinha = pessoas[indice + 1] ?? pessoas[indice - 1];
    if (!vizinha) {
      mudar(id, { nome: '', conferir: false });
      campos.current.get(id)?.focus();
      return;
    }
    aFocar.current = vizinha.id;
    aoMudar((atuais) => atuais.filter((pessoa) => pessoa.id !== id));
  };

  const aoTeclar = (evento: KeyboardEvent<HTMLInputElement>, { id, nome }: NomeDaLista, indice: number) => {
    if (evento.key !== 'Enter') return;
    evento.preventDefault();
    if (!nome.trim() || erros[indice]) {
      aoTerminar();
      return;
    }
    mudar(id, { nome: capitalizarNome(nome) });
    const proxima = pessoas[indice + 1];
    if (proxima) campos.current.get(proxima.id)?.focus();
    else colocarOutro();
  };

  return (
    <div className={juntarClasses(styles.nomes, emColunas && styles.emColunas)}>
      {pessoas.map((pessoa, indice) => {
        const { id, nome, conferir } = pessoa;
        return (
          <CampoDaPreparacao
            key={id}
            ref={(campo) => {
              if (campo) campos.current.set(id, campo);
              else campos.current.delete(id);
            }}
            rotulo={pessoas.length > 1 ? `Nome completo do ${indice + 1}º ${cargo}` : `Nome completo do ${cargo}`}
            exemplo="Nome completo"
            maxLength={TAMANHO_MAXIMO_DO_NOME}
            autoCapitalize="words"
            value={nome}
            erro={mostrarErros || conferir ? (erros[indice] ?? null) : null}
            rotuloDoX={nome ? `Tirar ${nome}` : 'Tirar este campo'}
            aoMudar={(valor) => mudar(id, { nome: valor })}
            aoTocarNoX={nome || pessoas.length > 1 ? () => tirar(indice) : undefined}
            onBlur={() => (nome.trim() ? mudar(id, { nome: capitalizarNome(nome), conferir: true }) : undefined)}
            onKeyDown={(evento) => aoTeclar(evento, pessoa, indice)}
          />
        );
      })}
      <button type="button" className={styles.outro} onClick={colocarOutro}>
        <Plus size={20} strokeWidth={2} aria-hidden="true" />
        Colocar outro {cargo}
      </button>
    </div>
  );
}
