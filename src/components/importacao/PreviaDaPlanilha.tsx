import { useEffect, useRef, useState } from 'react';
import { Check, CircleAlert, CircleCheck, Pencil, Plus, TableProperties } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Ficha } from '@/components/ui/Ficha';
import type { Correcao, LinhaComparada } from '@/regras/importacao';
import type { LinhaDaPlanilhaDTO, PlanilhaLidaResponseDTO } from '@/types/dto/importacao';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { CorrecaoDaLinha } from './CorrecaoDaLinha';
import styles from './Importacao.module.css';

export interface LinhaCorrigida {
  numero: number;
  texto: string;
}

interface PreviaDaPlanilhaProps {
  planilha: PlanilhaLidaResponseDTO;
  linhas: LinhaDaPlanilhaDTO[];
  comparadas: LinhaComparada[];
  salva: boolean;
  corrigida: LinhaCorrigida | null;
  aoCorrigir: (numero: number, correcao: Correcao) => void;
  aoDesfazer: () => void;
}

export function PreviaVazia() {
  return (
    <section className={styles.previa} aria-label="Prévia">
      <header className={juntarClasses(styles.topo, styles.topoVazio)}>
        <h2>Prévia</h2>
      </header>
      <div className={styles.vazia}>
        <TableProperties size={34} strokeWidth={2} aria-hidden="true" />
        <strong>A prévia aparece aqui</strong>
        <span>Envie a planilha para ver o que é novo e o que muda.</span>
      </div>
    </section>
  );
}

export function PreviaDaPlanilha({
  planilha,
  linhas,
  comparadas,
  salva,
  corrigida,
  aoCorrigir,
  aoDesfazer,
}: PreviaDaPlanilhaProps) {
  const [vendoErros, setVendoErros] = useState(false);
  const [aberta, setAberta] = useState<number | null>(null);
  const [voltarPara, setVoltarPara] = useState<number | null>(null);
  const aviso = useRef<HTMLDivElement>(null);
  const tabela = useRef<HTMLDivElement>(null);

  const mudancas = comparadas.filter(({ situacao }) => situacao === 'NOVO' || situacao === 'ALTERADO');
  const comErro = comparadas.filter(({ situacao }) => situacao === 'ERRO');
  const visiveis = vendoErros ? comErro : mudancas;

  useEffect(() => {
    if (salva) {
      setVendoErros(false);
      setAberta(null);
    }
  }, [salva]);

  useEffect(() => {
    if (corrigida) aviso.current?.focus();
  }, [corrigida]);

  useEffect(() => {
    if (voltarPara === null) return;
    tabela.current?.querySelector<HTMLElement>(`[data-corrigir="${voltarPara}"]`)?.focus();
    setVoltarPara(null);
  }, [voltarPara]);

  const mostrar = (erros: boolean) => {
    setVendoErros(erros);
    setAberta(null);
  };

  return (
    <section className={styles.previa} aria-label={salva ? 'O que foi salvo' : 'Prévia'}>
      <header className={styles.topo}>
        <h2>{salva ? 'O que foi salvo' : 'Prévia'}</h2>
        <div className={styles.fichas} role="group" aria-label="Mostrar">
          <Ficha
            rotulo={`${salva ? 'Salvas' : 'Mudanças'} ${mudancas.length}`}
            marcada={!vendoErros}
            aoClicar={() => mostrar(false)}
          />
          <Ficha
            rotulo={`${salva ? 'Ficaram de fora' : 'Erros'} ${comErro.length}`}
            marcada={vendoErros}
            aoClicar={() => mostrar(true)}
          />
        </div>
      </header>

      {corrigida ? (
        <div ref={aviso} className={styles.corrigida} role="status" tabIndex={-1}>
          <CircleCheck size={22} strokeWidth={2} aria-hidden="true" />
          <p>
            <strong>Linha {corrigida.numero} corrigida</strong>
            <span>{corrigida.texto}</span>
          </p>
          <Botao
            variante="secondary"
            tamanho="sm"
            onClick={() => {
              setVendoErros(true);
              setAberta(null);
              setVoltarPara(corrigida.numero);
              aoDesfazer();
            }}
          >
            Desfazer
          </Botao>
        </div>
      ) : null}

      {visiveis.length > 0 ? (
        <div className={styles.rolagem}>
          <div
            ref={tabela}
            className={juntarClasses(styles.tabela, vendoErros && styles.comErros)}
            role="table"
            aria-label={vendoErros ? 'Linhas com erro' : 'Linhas com mudança'}
          >
            <div className={styles.cabecalho} role="row">
              <span role="columnheader">Linha</span>
              <span role="columnheader">Unidade</span>
              <span role="columnheader">Morador</span>
              <span role="columnheader">{vendoErros ? 'O que está errado' : salva ? 'O que mudou' : 'O que muda'}</span>
              <span role="columnheader">Situação</span>
              {vendoErros ? (
                <span role="columnheader">
                  <span className="visually-hidden">Ação</span>
                </span>
              ) : null}
            </div>
            {visiveis.map((comparada) => {
              const { linha, erro, mudancas: descricao } = comparada;
              const corrigindo = !salva && aberta === linha.linha;
              const podeCorrigir = !salva && erro !== null && erro.tipo !== 'SO_NA_PLANILHA';
              return (
                <div key={linha.linha} className={juntarClasses(styles.linha, corrigindo && styles.aberta)} role="row">
                  <span className={styles.numero} role="cell">
                    {linha.linha}
                  </span>
                  <span className={styles.unidade} role="cell">
                    {formatarUnidade(linha.unidade)}
                  </span>
                  <span className={styles.nome} role="cell">
                    {linha.nome}
                  </span>
                  <span className={styles.descricao} role="cell">
                    {erro ? erro.motivo : descricao.join('. ')}
                    {erro ? <small>{erro.dica}</small> : null}
                  </span>
                  <span className={styles.situacao} role="cell">
                    <SeloDaLinha situacao={comparada.situacao} salva={salva} />
                  </span>
                  {vendoErros ? (
                    <div className={styles.acao} role="cell">
                      {corrigindo && erro ? (
                        <CorrecaoDaLinha
                          comparada={comparada}
                          linhas={linhas}
                          planilha={planilha}
                          aoAplicar={(correcao) => {
                            setAberta(null);
                            aoCorrigir(linha.linha, correcao);
                          }}
                          aoCancelar={() => {
                            setAberta(null);
                            setVoltarPara(linha.linha);
                          }}
                        />
                      ) : podeCorrigir ? (
                        <Botao
                          variante="secondary"
                          tamanho="sm"
                          data-corrigir={linha.linha}
                          aria-label={`Corrigir a linha ${linha.linha}`}
                          onClick={() => setAberta(linha.linha)}
                        >
                          Corrigir
                        </Botao>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          {vendoErros ? (
            <p className={styles.nota}>
              {salva
                ? 'Corrija essas linhas na planilha e envie de novo.'
                : 'Corrija aqui ou na planilha. O que você corrige aqui não muda o arquivo original.'}
            </p>
          ) : null}
        </div>
      ) : (
        <div className={styles.vazia}>
          <CircleCheck size={34} strokeWidth={2} aria-hidden="true" />
          <strong>{vendoErros ? 'Nenhuma linha com erro' : 'Nada para mudar'}</strong>
          <span>
            {vendoErros
              ? 'Todas as linhas da planilha estão certas.'
              : 'O que está certo na planilha já está igual ao cadastro.'}
          </span>
        </div>
      )}
    </section>
  );
}

const SELOS = {
  NOVO: { icone: Plus, texto: 'Novo', classe: styles.seloPositivo },
  ALTERADO: { icone: Pencil, texto: 'Alterado', classe: styles.seloDestaque },
  SALVO: { icone: Check, texto: 'Salvo', classe: styles.seloPositivo },
  ERRO: { icone: CircleAlert, texto: 'Erro', classe: styles.seloNegativo },
};

function SeloDaLinha({ situacao, salva }: { situacao: LinhaComparada['situacao']; salva: boolean }) {
  if (situacao === 'IGUAL') return null;
  const { icone: Icone, texto, classe } = SELOS[salva && situacao !== 'ERRO' ? 'SALVO' : situacao];
  return (
    <span className={juntarClasses(styles.selo, classe)}>
      <Icone size={13} strokeWidth={2} aria-hidden="true" />
      {texto}
    </span>
  );
}
