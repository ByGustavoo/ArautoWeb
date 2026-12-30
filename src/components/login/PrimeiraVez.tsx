import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Check, CircleX } from 'lucide-react';
import { MarcaAplicacao } from '@/components/comum/MarcaAplicacao';
import { TextoEmPalavras } from '@/components/comum/TextoEmPalavras';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import { useSessao } from '@/providers/ProvedorSessao';
import { TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO, validarNomeDoCondominio } from '@/regras/condominio';
import { montarPreparacao, validarNomes } from '@/regras/preparacao';
import { juntarClasses } from '@/utils/juntarClasses';
import { CampoDaPreparacao } from './CampoDaPreparacao';
import styles from './Entrada.module.css';
import { ListaDeNomes, nomeVazio } from './ListaDeNomes';
import type { NomeDaLista } from './ListaDeNomes';

const PASSOS = [
  { titulo: 'Qual é o nome do condomínio?', explicacao: 'Ele aparece no alto de todas as telas.' },
  { titulo: 'Quem é o síndico?', explicacao: 'Pode ser mais de um.' },
  { titulo: 'Quem são os porteiros?', explicacao: 'Coloque todos que trabalham na portaria.' },
] as const;
const ULTIMO = PASSOS.length - 1;
const NOMES_EM_UMA_COLUNA = 4;

const soNomes = (lista: readonly NomeDaLista[]) => lista.map(({ nome }) => nome);

export function PrimeiraVez() {
  const { preparar } = useSessao();
  const { enviando, falhou, enviar } = useEnvio();
  const formulario = useRef<HTMLFormElement>(null);
  const [passo, setPasso] = useState(0);
  const [tentou, setTentou] = useState(false);
  const [condominio, setCondominio] = useState('');
  const [sindicos, setSindicos] = useState(() => [nomeVazio()]);
  const [porteiros, setPorteiros] = useState(() => [nomeVazio()]);

  const { titulo, explicacao } = PASSOS[passo] ?? PASSOS[0];
  const pessoas = passo === 1 ? sindicos : porteiros;
  const erroDoCondominio = validarNomeDoCondominio(condominio);
  const errosDosNomes = validarNomes(soNomes(pessoas), passo === ULTIMO ? soNomes(sindicos) : []);
  const temErro = passo === 0 ? erroDoCondominio !== null : errosDosNomes.some((erro) => erro !== null);

  const irPara = (proximo: number) => {
    setTentou(false);
    setPasso(proximo);
  };

  const continuar = (evento?: FormEvent) => {
    evento?.preventDefault();
    if (enviando) return;
    if (temErro) {
      setTentou(true);
      requestAnimationFrame(() => formulario.current?.querySelector<HTMLInputElement>('[aria-invalid]')?.focus());
      return;
    }
    if (passo < ULTIMO) {
      irPara(passo + 1);
      return;
    }
    void enviar(() =>
      preparar(montarPreparacao({ condominio, sindicos: soNomes(sindicos), porteiros: soNomes(porteiros) })),
    );
  };

  return (
    <form
      key={passo}
      ref={formulario}
      className={juntarClasses(styles.conteudo, passo > 0 && pessoas.length > NOMES_EM_UMA_COLUNA && styles.largo)}
      noValidate
      onSubmit={continuar}
    >
      <MarcaAplicacao />
      <div className={styles.progresso} data-peca="progresso">
        <div className={styles.barras} aria-hidden="true">
          {PASSOS.map((outro, indice) => (
            <span key={outro.titulo} data-feito={indice <= passo || undefined} />
          ))}
        </div>
        <p>
          Passo {passo + 1} de {PASSOS.length}
        </p>
      </div>
      <header className={styles.abertura}>
        <h1 className={styles.titulo}>
          <TextoEmPalavras texto={titulo} />
        </h1>
        <p className={styles.explicacao}>{explicacao}</p>
      </header>
      <div className={styles.campos} data-peca="campos">
        {passo === 0 ? (
          <CampoDaPreparacao
            rotulo="Nome do condomínio"
            exemplo="Nome do condomínio"
            maxLength={TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO}
            autoFocus
            value={condominio}
            erro={tentou ? erroDoCondominio : null}
            rotuloDoX="Apagar o nome"
            aoMudar={setCondominio}
            aoTocarNoX={condominio ? () => setCondominio('') : undefined}
          />
        ) : (
          <ListaDeNomes
            key={passo}
            cargo={passo === 1 ? 'síndico' : 'porteiro'}
            emColunas={pessoas.length > NOMES_EM_UMA_COLUNA}
            pessoas={pessoas}
            erros={errosDosNomes}
            mostrarErros={tentou}
            aoMudar={passo === 1 ? setSindicos : setPorteiros}
            aoTerminar={continuar}
          />
        )}
        {falhou ? (
          <Aviso tom="negativo" compacto icone={CircleX} titulo="Não foi possível guardar" role="alert">
            <p>Os nomes continuam aqui. Tente de novo.</p>
          </Aviso>
        ) : null}
      </div>
      <div className={styles.botoes} data-peca="botoes">
        {passo > 0 ? (
          <Botao variante="secondary" className={styles.botao} disabled={enviando} onClick={() => irPara(passo - 1)}>
            Voltar
          </Botao>
        ) : null}
        <Botao
          type="submit"
          className={styles.botao}
          icone={passo < ULTIMO ? ArrowRight : Check}
          iconeNoFim
          carregando={enviando}
        >
          {passo < ULTIMO ? 'Continuar' : 'Começar a usar'}
        </Botao>
      </div>
    </form>
  );
}
