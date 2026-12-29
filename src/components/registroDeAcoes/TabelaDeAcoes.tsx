import { ChevronDown } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Iniciais } from '@/components/ui/Iniciais';
import { useListaAosPoucos } from '@/hooks/useListaAosPoucos';
import { NOME_DO_TIPO, contarMudancas, descreverQuando } from '@/regras/registroDeAcoes';
import type { AcaoResponseDTO } from '@/types/dto/registroDeAcoes';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './Registro.module.css';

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
        <div className={styles.cabecalho} role="row">
          <span role="columnheader">Quando</span>
          <span role="columnheader">Usuário</span>
          <span role="columnheader">O que fez</span>
          <span role="columnheader">Unidade</span>
          <span role="columnheader">Tipo</span>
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
