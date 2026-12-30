import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, CircleCheck } from 'lucide-react';
import { PreviaDoNome } from '@/components/condominio/PreviaDoNome';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { useDados } from '@/hooks/useDados';
import { useEnvio } from '@/hooks/useEnvio';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useEstadoDoCondominio } from '@/providers/ProvedorCondominio';
import { useUsuario } from '@/providers/ProvedorSessao';
import {
  TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO,
  descreverNomeAtual,
  limparNomeDoCondominio,
  validarNomeDoCondominio,
} from '@/regras/condominio';
import { buscarCondominio, mudarNomeDoCondominio } from '@/services/condominioService';
import type { CondominioResponseDTO } from '@/types/dto/condominio';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaCondominio.module.css';

type Resultado = 'SALVO' | 'NADA_MUDOU' | null;

const TITULO_DO_FORMULARIO = 'Nome do condomínio';
const TITULO_DA_PREVIA = 'Como vai ficar';
const SALVAR = 'Salvar nome';

const naoMudar = () => undefined;

export function PaginaCondominio() {
  useTituloDaAba('Dados do condomínio');
  const { atualizar: atualizarMenu } = useEstadoDoCondominio();
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscarCondominio, { comEsqueleto: true });
  const atualizarTudo = async () => {
    await Promise.all([atualizar(), atualizarMenu()]);
  };

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <h1>Dados do condomínio</h1>
        <p>O nome aparece no menu e na tela de entrada</p>
      </header>
      {dados ? (
        <NomeDoCondominio condominio={dados} aoAtualizar={atualizarTudo} />
      ) : falhou ? (
        <section className={juntarClasses(styles.cartao, styles.semDados)}>
          <AvisoDaLista
            titulo="Não foi possível carregar os dados"
            texto="Confira a conexão e tente de novo."
            acao={
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            }
          />
        </section>
      ) : (
        <NomeCarregando />
      )}
    </div>
  );
}

function NomeCarregando() {
  return (
    <Esqueleto className={styles.colunas}>
      <section className={juntarClasses(styles.cartao, styles.formulario)}>
        <h2>{TITULO_DO_FORMULARIO}</h2>
        <CampoTexto rotulo="Nome" readOnly value="" acao={<Osso className={styles.nomeCarregando} largura={222} />} />
        <p className={styles.explicacao}>
          <Osso largura={376} />
        </p>
        <div className={styles.botoes}>
          <Botao tamanho="lg" icone={Check}>
            {SALVAR}
          </Botao>
        </div>
        <footer className={styles.atual}>
          <span>Nome atual</span>
          <strong>
            <Osso largura={228} />
          </strong>
          <span>
            <Osso largura={292} />
          </span>
        </footer>
      </section>
      <section className={juntarClasses(styles.cartao, styles.previa)}>
        <h2>{TITULO_DA_PREVIA}</h2>
        <PreviaDoNome nome={<Osso largura={168} />} aoMedir={naoMudar} />
      </section>
    </Esqueleto>
  );
}

interface NomeDoCondominioProps {
  condominio: CondominioResponseDTO;
  aoAtualizar: () => Promise<void>;
}

function NomeDoCondominio({ condominio, aoAtualizar }: NomeDoCondominioProps) {
  const autor = useUsuario();
  const { enviando, falhou, enviar } = useEnvio();
  const colunas = useRevelacao<HTMLDivElement>();
  const campo = useRef<HTMLInputElement>(null);
  const [nome, setNome] = useState(condominio.nome);
  const [tentou, setTentou] = useState(false);
  const [cabeNoMenu, setCabeNoMenu] = useState(true);
  const [resultado, setResultado] = useState<Resultado>(null);

  const erro = validarNomeDoCondominio(nome);
  const limpo = limparNomeDoCondominio(nome);

  const alterar = (novo: string) => {
    setNome(novo);
    setResultado(null);
  };

  const desfazer = () => {
    alterar(condominio.nome);
    setTentou(false);
    campo.current?.focus();
  };

  const salvar = (evento: FormEvent) => {
    evento.preventDefault();
    if (enviando) return;
    setTentou(true);
    if (erro) {
      campo.current?.focus();
      return;
    }
    setNome(limpo);
    if (limpo === condominio.nome) {
      setResultado('NADA_MUDOU');
      return;
    }
    enviar(async () => {
      await mudarNomeDoCondominio({ nome: limpo }, autor);
      await aoAtualizar();
      setTentou(false);
      setResultado('SALVO');
    });
  };

  return (
    <div ref={colunas} className={styles.colunas}>
      <form className={juntarClasses(styles.cartao, styles.formulario)} noValidate onSubmit={salvar}>
        <h2>{TITULO_DO_FORMULARIO}</h2>
        <CampoTexto
          ref={campo}
          rotulo="Nome"
          maxLength={TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO}
          autoComplete="off"
          spellCheck={false}
          readOnly={enviando}
          dica={`${nome.length} de ${TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO}`}
          erro={tentou ? (erro ?? undefined) : undefined}
          value={nome}
          onChange={(evento) => alterar(evento.target.value)}
          onBlur={() => setTentou(true)}
        />
        <div role="status">
          {resultado === 'SALVO' ? (
            <Aviso tom="positivo" compacto icone={CircleCheck} titulo="Nome salvo">
              Já aparece no menu e na tela de entrada.
            </Aviso>
          ) : (
            <p className={styles.explicacao}>
              {resultado === 'NADA_MUDOU'
                ? 'O nome continua o mesmo.'
                : cabeNoMenu
                  ? 'Porteiros e síndicos passam a ver o nome novo na hora.'
                  : 'O nome não cabe inteiro no menu. Veja na prévia como ele fica.'}
            </p>
          )}
        </div>
        <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
        <div className={styles.botoes}>
          <Botao type="submit" tamanho="lg" icone={Check} carregando={enviando}>
            {SALVAR}
          </Botao>
          {nome !== condominio.nome ? (
            <Botao variante="ghost" tamanho="lg" disabled={enviando} onClick={desfazer}>
              Desfazer
            </Botao>
          ) : null}
        </div>
        <footer className={styles.atual} data-revela>
          <span>Nome atual</span>
          <strong>{condominio.nome}</strong>
          <span>{descreverNomeAtual(condominio, AGORA_FICTICIO)}</span>
        </footer>
      </form>
      <section className={juntarClasses(styles.cartao, styles.previa)} aria-labelledby="titulo-da-previa">
        <h2 id="titulo-da-previa">{TITULO_DA_PREVIA}</h2>
        <PreviaDoNome nome={limpo || condominio.nome} aoMedir={setCabeNoMenu} />
      </section>
    </div>
  );
}
