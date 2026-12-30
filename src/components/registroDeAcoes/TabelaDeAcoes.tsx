import { ChevronDown } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Osso } from '@/components/ui/Esqueleto';
import { Iniciais } from '@/components/ui/Iniciais';
import { useListaAosPoucos } from '@/hooks/useListaAosPoucos';
import { NOME_DO_TIPO, contarMudancas, descreverQuando } from '@/regras/registroDeAcoes';
import type { AcaoResponseDTO } from '@/types/dto/registroDeAcoes';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { variar } from '@/utils/variar';
import styles from './Registro.module.css';

const COLUNAS = ['Quando', 'Usuário', 'O que fez', 'Unidade', 'Tipo'];
const LINHAS_CARREGANDO = 11;

interface TabelaDeAcoesProps {
  acoes: AcaoResponseDTO[];
  agora: string;
  idAberta: string | null;
  parada: boolean;
  aoAbrir: (id: string) => void;
}

export function TabelaDeAcoes({ acoes, agora, idAberta, parada, aoAbrir }: TabelaDeAcoesProps) {
  const { mostrados, fim } = useListaAosPoucos(acoes.length, parada);

  return (
    <>
      <div
        className={styles.tabela}
        role="table"
        aria-label="Ações registradas"
        aria-rowcount={acoes.length + 1}
        data-com-painel={idAberta !== null || undefined}
      >
        <div className={styles.cabecalho} role="row" data-fixo>
          {COLUNAS.map((coluna) => (
            <span key={coluna} role="columnheader">
              {coluna}
            </span>
          ))}
        </div>
        {acoes.slice(0, mostrados).map((acao) => (
          <LinhaDaAcao key={acao.id} acao={acao} agora={agora} aberta={acao.id === idAberta} aoAbrir={aoAbrir} />
        ))}
      </div>
      <div ref={fim} className={styles.fim} aria-hidden="true" />
    </>
  );
}

interface LinhaDaAcaoProps {
  acao: AcaoResponseDTO;
  agora: string;
  aberta: boolean;
  aoAbrir: (id: string) => void;
}

function LinhaDaAcao({ acao, agora, aberta, aoAbrir }: LinhaDaAcaoProps) {
  const { id, em, por, descricao, alvo, unidade, tipo, importacao } = acao;
  const abrir = importacao && !aberta ? () => aoAbrir(id) : undefined;

  return (
    <div className={styles.linha} role="row" data-aberta={aberta || undefined} data-abre={abrir && true} onClick={abrir}>
      <time className={styles.quando} role="cell" dateTime={em}>
        {descreverQuando(em, agora)}
      </time>
      <span className={styles.quem} role="cell">
        <Iniciais nome={por} />
        {por}
      </span>
      <span className={styles.fez} role="cell">
        {descricao}
        {alvo ? (
          <>
            {' '}
            <strong>{alvo}</strong>
          </>
        ) : null}
        {importacao ? `, ${contarMudancas(importacao.mudancas.length)}` : null}
      </span>
      <span className={styles.unidade} role="cell">
        {unidade ? formatarUnidade(unidade) : null}
      </span>
      <span className={styles.tipo} role="cell">
        <span className={styles.selo}>{NOME_DO_TIPO[tipo]}</span>
      </span>
      {importacao ? (
        <span className={styles.ver} role="cell">
          <Botao
            id={`ver-${id}`}
            variante="secondary"
            tamanho="sm"
            icone={ChevronDown}
            iconeNoFim
            aria-label={`Ver as mudanças de ${importacao.arquivo}`}
            aria-expanded={aberta}
          >
            Ver
          </Botao>
        </span>
      ) : null}
    </div>
  );
}

export function AcoesCarregando() {
  return (
    <div className={styles.tabela}>
      <div className={styles.cabecalho}>
        {COLUNAS.map((coluna) => (
          <span key={coluna}>{coluna}</span>
        ))}
      </div>
      {Array.from({ length: LINHAS_CARREGANDO }, (_, linha) => (
        <div key={linha} className={styles.linha}>
          <span className={styles.quando}>
            <Osso largura={92} />
          </span>
          <span className={styles.quem}>
            <Osso className={styles.retrato} largura={34} altura={34} />
            <Osso largura={variar(linha, 82, 108)} />
          </span>
          <span className={styles.fez}>
            <Osso largura={variar(linha + 2, 210, 330)} />
          </span>
          <span className={styles.unidade}>
            <Osso largura={56} />
          </span>
          <span className={styles.tipo}>
            <Osso largura={variar(linha, 58, 82)} altura={22} />
          </span>
        </div>
      ))}
    </div>
  );
}
