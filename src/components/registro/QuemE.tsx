import type { FormEvent } from 'react';
import { Check, CircleAlert, History } from 'lucide-react';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { EscolhaPorFichas } from '@/components/ui/EscolhaPorFichas';
import type { FormularioDeEntrada } from '@/regras/preenchimentoDaEntrada';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import type { ErrosDoCadastro } from '@/regras/validacaoEntrada';
import type { AutorizacaoResponseDTO, TipoPessoa } from '@/types/dto/portaria';
import { PERGUNTAS } from './BarraDePassos';
import { Esperados } from './Esperados';
import styles from './QuemE.module.css';

const EMPRESAS = ['iFood', 'Rappi', 'Mercado Livre', 'Amazon', 'Correios'];

interface QuemEProps {
  tipo: TipoPessoa;
  formulario: FormularioDeEntrada;
  erros: ErrosDoCadastro;
  reconhecida: boolean;
  historico: string | null;
  ehHomonimo: boolean;
  esperados: AutorizacaoResponseDTO[];
  conferindo: boolean;
  aoMudar: (mudanca: Partial<FormularioDeEntrada>) => void;
  aoSairDoCampo: (campo: 'placa' | 'documento') => void;
  aoEscolherEsperado: (idAutorizacao: number) => Promise<void>;
  aoContinuar: () => void;
}

export function QuemE({
  tipo,
  formulario,
  erros,
  reconhecida,
  historico,
  ehHomonimo,
  esperados,
  conferindo,
  aoMudar,
  aoSairDoCampo,
  aoEscolherEsperado,
  aoContinuar,
}: QuemEProps) {
  const ehEntregador = tipo === 'ENTREGADOR';

  const continuar = (evento: FormEvent) => {
    evento.preventDefault();
    if (!conferindo) aoContinuar();
  };

  return (
    <form className={styles.quemE} noValidate onSubmit={continuar}>
      <header className={styles.topo}>
        <h2>{PERGUNTAS[0]}</h2>
        <p>
          {ehEntregador ? 'Escreva o nome e toque na empresa' : 'Escreva o nome ou toque em quem já tem autorização'}
        </p>
      </header>
      <div className={styles.campos}>
        <CampoTexto
          rotulo="Nome completo"
          tamanho="xl"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          data-foco
          erro={erros.nome}
          value={formulario.nome}
          onChange={(evento) => aoMudar({ nome: evento.target.value })}
          acao={reconhecida ? <Check className={styles.reconhecido} size={20} strokeWidth={2} aria-hidden="true" /> : null}
          aviso={
            ehHomonimo ? (
              <Aviso compacto tom="negativo" icone={CircleAlert} titulo="Existe uma pessoa bloqueada com esse nome">
                <p>Confira o documento antes de registrar.</p>
              </Aviso>
            ) : historico ? (
              <p className={styles.historico}>
                <History size={18} strokeWidth={2} aria-hidden="true" />
                {historico}
              </p>
            ) : null
          }
        />
        <CampoTexto
          rotulo="Placa"
          opcional
          tamanho="xl"
          placeholder="ABC1D23"
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          erro={erros.placa}
          value={formulario.placa}
          onChange={(evento) => aoMudar({ placa: evento.target.value.toUpperCase() })}
          onBlur={() => aoSairDoCampo('placa')}
        />
        {ehEntregador ? null : (
          <CampoTexto
            rotulo="RG ou CPF"
            opcional
            tamanho="xl"
            placeholder="Número do documento"
            maxLength={18}
            autoComplete="off"
            erro={erros.documento}
            value={formulario.documento}
            onChange={(evento) => aoMudar({ documento: evento.target.value })}
            onBlur={() => aoSairDoCampo('documento')}
          />
        )}
        <Botao type="submit" tamanho="xl" larguraTotal carregando={conferindo}>
          Continuar
        </Botao>
      </div>
      {ehEntregador ? (
        <div className={styles.empresas}>
          <EscolhaPorFichas
            grande
            rotulo="Empresa ou aplicativo"
            rotuloDaOutra="Nome da empresa"
            opcoes={EMPRESAS}
            valor={formulario.empresa}
            aoMudar={(empresa) => aoMudar({ empresa })}
          />
        </div>
      ) : (
        <Esperados autorizacoes={esperados} aoEscolher={aoEscolherEsperado} />
      )}
    </form>
  );
}
