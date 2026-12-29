import type { ReactNode, Ref } from 'react';
import { Building2, Check, CircleAlert, CircleCheck, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { contarMudancas, descreverForaDaPlanilha, montarPlanilhaModelo } from '@/regras/importacao';
import type { ProblemaDoArquivo, ResumoDaPlanilha } from '@/regras/importacao';
import { caminhos } from '@/routes/caminhos';
import type { PlanilhaImportadaResponseDTO, PlanilhaLidaResponseDTO } from '@/types/dto/importacao';
import { baixarTexto } from '@/utils/baixarTexto';
import { formatarHora } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Importacao.module.css';

interface PainelDaPlanilhaProps {
  planilha: PlanilhaLidaResponseDTO | null;
  resumo: ResumoDaPlanilha;
  salva: PlanilhaImportadaResponseDTO | null;
  problema: ProblemaDoArquivo | null;
  arrastando: boolean;
  lendo: boolean;
  salvando: boolean;
  falhouAoSalvar: boolean;
  avisoDoArquivo: Ref<HTMLDivElement>;
  avisoDeSalva: Ref<HTMLDivElement>;
  aoPedirArquivo: () => void;
  aoSalvar: () => void;
}

export function PainelDaPlanilha({
  planilha,
  resumo,
  salva,
  problema,
  arrastando,
  lendo,
  salvando,
  falhouAoSalvar,
  avisoDoArquivo,
  avisoDeSalva,
  aoPedirArquivo,
  aoSalvar,
}: PainelDaPlanilhaProps) {
  const navegar = useNavigate();
  const total = resumo.novos + resumo.alterados;

  return (
    <section className={styles.painel} aria-label="Planilha">
      <h2>Planilha</h2>

      {salva ? (
        <Aviso
          ref={avisoDeSalva}
          tom="positivo"
          compacto
          icone={CircleCheck}
          titulo={`${contarMudancas(salva.mudancasSalvas)} ${salva.mudancasSalvas === 1 ? 'salva' : 'salvas'}`}
          role="status"
        >
          {descreverForaDaPlanilha(resumo.comErro)}
        </Aviso>
      ) : null}

      {problema ? (
        <Aviso ref={avisoDoArquivo} tom="negativo" compacto icone={CircleAlert} titulo={problema.titulo} role="alert">
          {problema.texto}
        </Aviso>
      ) : null}

      {planilha ? (
        <>
          <Caixa
            icone={<FileSpreadsheet size={28} strokeWidth={2} aria-hidden="true" />}
            titulo={planilha.arquivo}
            texto={`${planilha.linhas.length} linhas, ${
              salva ? `salva às ${formatarHora(salva.salvaEm)}` : `enviada às ${formatarHora(planilha.lidaEm)}`
            }`}
            destacada={arrastando}
            acao={
              salva ? null : (
                <Botao variante="ghost" tamanho="sm" carregando={lendo} disabled={salvando} onClick={aoPedirArquivo}>
                  Trocar
                </Botao>
              )
            }
          />
          <dl className={styles.numeros}>
            <Numero rotulo="Moradores e unidades novos" valor={resumo.novos} />
            <Numero rotulo="Alterados" valor={resumo.alterados} />
            <Numero rotulo="Sem mudança" valor={resumo.iguais} />
            <Numero rotulo={salva ? 'Ficaram de fora' : 'Com erro'} valor={resumo.comErro} negativo />
          </dl>
        </>
      ) : (
        <div
          className={juntarClasses(styles.envio, arrastando && styles.arrastando, problema && styles.envioRecusado)}
        >
          <FileSpreadsheet size={46} strokeWidth={2} aria-hidden="true" />
          <strong>{arrastando ? 'Solte a planilha aqui' : 'Arraste a planilha para cá'}</strong>
          <span>Aceita arquivos .xlsx e .csv</span>
          <Botao tamanho="lg" icone={Upload} carregando={lendo} onClick={aoPedirArquivo}>
            {lendo ? 'Lendo a planilha' : 'Escolher arquivo'}
          </Botao>
        </div>
      )}

      {salva ? null : (
        <Caixa
          icone={<Download size={24} strokeWidth={2} aria-hidden="true" />}
          titulo="Planilha modelo"
          texto="Com um exemplo"
          acao={
            <Botao
              variante="secondary"
              aria-label="Baixar a planilha modelo"
              onClick={() => baixarTexto('planilha-modelo.csv', montarPlanilhaModelo(), 'text/csv;charset=utf-8')}
            >
              Baixar
            </Botao>
          }
        />
      )}

      <div className={styles.rodape}>
        {salva ? (
          <>
            <Botao variante="secondary" tamanho="lg" larguraTotal icone={Building2} onClick={() => navegar(caminhos.unidades)}>
              Ver unidades e moradores
            </Botao>
            <Botao tamanho="lg" larguraTotal icone={Upload} carregando={lendo} onClick={aoPedirArquivo}>
              Enviar outra planilha
            </Botao>
          </>
        ) : (
          <>
            <p>Nada é salvo antes da sua confirmação. Linhas com erro ficam de fora.</p>
            {falhouAoSalvar ? (
              <Aviso tom="negativo" compacto icone={CircleAlert} titulo="Não foi possível salvar" role="alert">
                Nada mudou no cadastro. Tente de novo.
              </Aviso>
            ) : null}
            {planilha ? (
              <Botao
                tamanho="lg"
                larguraTotal
                icone={total > 0 ? Check : undefined}
                carregando={salvando}
                disabled={total === 0 || lendo}
                onClick={aoSalvar}
              >
                {total > 0 ? `Salvar ${contarMudancas(total)}` : 'Nenhuma mudança para salvar'}
              </Botao>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

interface CaixaProps {
  icone: ReactNode;
  titulo: string;
  texto: string;
  acao: ReactNode;
  destacada?: boolean;
}

function Caixa({ icone, titulo, texto, acao, destacada = false }: CaixaProps) {
  return (
    <div className={juntarClasses(styles.caixa, destacada && styles.arrastando)}>
      {icone}
      <div>
        <strong>{titulo}</strong>
        <span>{texto}</span>
      </div>
      {acao}
    </div>
  );
}

function Numero({ rotulo, valor, negativo = false }: { rotulo: string; valor: number; negativo?: boolean }) {
  return (
    <div>
      <dt>{rotulo}</dt>
      <dd className={negativo && valor > 0 ? styles.negativo : undefined}>{valor}</dd>
    </div>
  );
}
