import { useId, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { Check, CircleAlert, History, LogIn, Phone, X } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { EntradaNegada } from '@/components/consulta/EntradaNegada';
import { RegistroConcluido } from '@/components/consulta/RegistroConcluido';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { EscolhaDePessoa } from '@/components/ui/EscolhaDePessoa';
import { EscolhaPorFichas } from '@/components/ui/EscolhaPorFichas';
import { SeletorDeUnidade } from '@/components/ui/SeletorDeUnidade';
import { useRegistroNaPortaria } from '@/hooks/useRegistroNaPortaria';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { pessoaEscolhida } from '@/regras/escolhaDePessoa';
import {
  autorizacaoEmUso,
  contarHistorico,
  escolherUnidade,
  resumirHistorico,
} from '@/regras/preenchimentoDaEntrada';
import type { EstadoDaEntrada, FormularioDeEntrada } from '@/regras/preenchimentoDaEntrada';
import { TAMANHO_MAXIMO_DO_NOME, validarCadastro, validarQuemLiberou } from '@/regras/validacaoEntrada';
import type { CadastroRapido } from '@/regras/validacaoEntrada';
import { reconhecerPessoa } from '@/services/consultaService';
import type { PessoaConsultadaResponseDTO, UnidadeResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import type { TipoPessoa } from '@/types/dto/portaria';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { formatarPlaca } from '@/utils/placas';
import { Passo } from './Passo';
import styles from './Registro.module.css';

interface TresPerguntasProps {
  tipo: TipoPessoa;
  unidades: UnidadeResponseDTO[];
  estado: EstadoDaEntrada;
  ehHomonimo: boolean;
  registro: VisitaResponseDTO | null;
  aoMudar: Dispatch<SetStateAction<EstadoDaEntrada>>;
  aoReconhecer: (pessoa: PessoaConsultadaResponseDTO | null) => void;
  aoRegistrar: (visita: VisitaResponseDTO) => void;
  aoRegistrarOutra: () => void;
}

export const PERGUNTAS = ['Quem é?', 'Para onde vai?', 'Quem deixou entrar?'] as const;

const EMPRESAS = ['iFood', 'Rappi', 'Mercado Livre', 'Amazon', 'Correios'];
const ORDEM_DOS_CAMPOS = ['nome', 'placa', 'documento', 'unidade'] as const;

export function TresPerguntas({
  tipo,
  unidades,
  estado,
  ehHomonimo,
  registro,
  aoMudar,
  aoReconhecer,
  aoRegistrar,
  aoRegistrarOutra,
}: TresPerguntasProps) {
  const prefixo = useId();
  const passoDeQuemLiberou = useRef<HTMLElement>(null);
  const [tentou, setTentou] = useState<Partial<Record<keyof CadastroRapido, boolean>>>({});
  const [unidadeConferida, setUnidadeConferida] = useState<string | null>(null);
  const [conferindo, setConferindo] = useState(false);
  const [negando, setNegando] = useState(false);
  const { enviando, falha, registrar, negar } = useRegistroNaPortaria(aoRegistrar);

  const { formulario, pessoa, escolha } = estado;
  const ehEntregador = tipo === 'ENTREGADOR';
  const encerrado = registro !== null;
  const chave = formulario.unidade && chaveDaUnidade(formulario.unidade);
  const destino = unidades.find(({ unidade }) => chaveDaUnidade(unidade) === chave) ?? null;
  const autorizacao = autorizacaoEmUso(estado);
  const historico = pessoa ? resumirHistorico(pessoa, AGORA_FICTICIO) : null;

  const todosOsErros = validarCadastro({ ...formulario, documento: ehEntregador ? '' : formulario.documento });
  const erroDe = (campo: keyof CadastroRapido) => (tentou[campo] ? todosOsErros[campo] : undefined);
  const mudar = (mudanca: Partial<FormularioDeEntrada>) =>
    aoMudar((atual) => ({ ...atual, formulario: { ...atual.formulario, ...mudanca } }));
  const conferirAoSair = (campo: 'placa' | 'documento') => () => setTentou((atual) => ({ ...atual, [campo]: true }));
  const travarDepoisDeRegistrar = (passo: HTMLElement | null) => {
    if (passo) passo.inert = encerrado;
  };

  const dados = {
    nome: capitalizarNome(formulario.nome),
    tipo,
    empresa: ehEntregador ? formulario.empresa.trim() || null : null,
    placa: formulario.placa.trim() ? formatarPlaca(formulario.placa) : null,
    documento: ehEntregador ? null : formulario.documento.trim() || null,
    unidade: formulario.unidade,
  };

  const cadastroCompleto = () => {
    setTentou({ nome: true, unidade: true, placa: true, documento: true });
    const primeiro = ORDEM_DOS_CAMPOS.find((campo) => todosOsErros[campo]);
    if (primeiro) document.getElementById(`${prefixo}-${primeiro}`)?.focus();
    return !primeiro;
  };

  const confirmar = async () => {
    setUnidadeConferida(chave);
    if (!cadastroCompleto() || !formulario.unidade) return;
    const liberadoPor = pessoaEscolhida(escolha);
    if (!liberadoPor) {
      const campo = escolha.outraPessoa ? 'input:not([type="radio"])' : 'input';
      passoDeQuemLiberou.current?.querySelector<HTMLInputElement>(campo)?.focus();
      return;
    }

    setConferindo(true);
    const encontrada = await reconhecerPessoa(dados.nome).catch(() => null);
    setConferindo(false);
    if (encontrada?.status === 'BLOQUEADO' && !ehHomonimo) {
      aoReconhecer(encontrada);
      return;
    }
    registrar({ ...dados, unidade: formulario.unidade, liberadoPor, idAutorizacao: autorizacao?.id ?? null });
  };

  return (
    <>
      <Passo
        ref={travarDepoisDeRegistrar}
        numero={1}
        titulo={PERGUNTAS[0]}
        dica={pessoa ? contarHistorico(pessoa) : 'Quem já veio tem os dados preenchidos'}
        encerrado={encerrado}
      >
        <CampoTexto
          id={`${prefixo}-nome`}
          rotulo="Nome completo"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          spellCheck={false}
          autoFocus={!pessoa}
          erro={erroDe('nome')}
          value={formulario.nome}
          onChange={(evento) => mudar({ nome: evento.target.value })}
          acao={
            pessoa ? <Check className={styles.reconhecido} size={18} strokeWidth={2} aria-hidden="true" /> : null
          }
        />
        {ehHomonimo ? (
          <Aviso tom="negativo" icone={CircleAlert} titulo="Existe uma pessoa bloqueada com esse nome">
            <p>Confira o documento antes de registrar.</p>
          </Aviso>
        ) : null}
        <CampoTexto
          id={`${prefixo}-placa`}
          rotulo="Placa"
          opcional
          placeholder="ABC1D23"
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          erro={erroDe('placa')}
          value={formulario.placa}
          onChange={(evento) => mudar({ placa: evento.target.value.toUpperCase() })}
          onBlur={conferirAoSair('placa')}
        />
        {ehEntregador ? (
          <EscolhaPorFichas
            rotulo="Empresa ou aplicativo"
            rotuloDaOutra="Nome da empresa"
            opcoes={EMPRESAS}
            valor={formulario.empresa}
            aoMudar={(empresa) => mudar({ empresa })}
          />
        ) : (
          <CampoTexto
            id={`${prefixo}-documento`}
            rotulo="RG ou CPF"
            opcional
            placeholder="Número do documento"
            maxLength={18}
            autoComplete="off"
            erro={erroDe('documento')}
            value={formulario.documento}
            onChange={(evento) => mudar({ documento: evento.target.value })}
            onBlur={conferirAoSair('documento')}
          />
        )}
        {historico ? (
          <p className={styles.historico}>
            <History size={19} strokeWidth={2} aria-hidden="true" />
            {historico}
          </p>
        ) : null}
      </Passo>

      <Passo
        ref={travarDepoisDeRegistrar}
        numero={2}
        titulo={PERGUNTAS[1]}
        dica={
          autorizacao
            ? 'A unidade da autorização já vem preenchida'
            : pessoa && destino
              ? 'A última visita já vem preenchida'
              : 'Escolha a unidade de destino'
        }
        encerrado={encerrado}
      >
        <SeletorDeUnidade
          idCampo={`${prefixo}-unidade`}
          rotulo="Unidade de destino"
          unidades={unidades}
          escolhida={destino}
          erro={erroDe('unidade')}
          aoEscolher={({ unidade }) => aoMudar((atual) => escolherUnidade(atual, unidade))}
        />
        {destino ? (
          <>
            <div className={styles.ramal}>
              <span>Ramal da {formatarUnidade(destino.unidade)}</span>
              <strong>{destino.ramal}</strong>
            </div>
            <div className={styles.moradores}>
              <h3>Quem mora lá</h3>
              <p>{destino.moradores.map(({ nome }) => nome).join(', ') || 'Sem moradores cadastrados'}</p>
            </div>
          </>
        ) : (
          <Aviso tom="neutro" icone={Phone} titulo="Escolha a unidade para ver o ramal" />
        )}
      </Passo>

      <Passo
        ref={passoDeQuemLiberou}
        numero={3}
        titulo={registro ? 'Registro feito' : negando ? 'Não pode entrar' : PERGUNTAS[2]}
        dica={
          registro
            ? 'Já está no histórico'
            : negando
              ? 'A tentativa fica no histórico'
              : autorizacao
                ? 'Autorizado para hoje, não precisa interfonar'
                : 'Marque quem atendeu o interfone'
        }
      >
        {registro ? (
          <RegistroConcluido registro={registro} aoRegistrarOutra={aoRegistrarOutra} />
        ) : negando ? (
          <>
            <AvisoDeFalha falha={falha} />
            <EntradaNegada
              semTitulo
              enviando={enviando}
              aoNegar={(motivo) => {
                if (cadastroCompleto()) negar({ ...dados, motivo });
              }}
              aoVoltar={() => setNegando(false)}
            />
          </>
        ) : (
          <>
            {destino ? (
              <EscolhaDePessoa
                rotulo={PERGUNTAS[2]}
                rotuloDaOutra="Nome de quem deixou entrar"
                pessoas={destino.moradores.map(({ nome, titular }) => ({
                  nome,
                  detalhe: titular ? 'Titular' : 'Mora na unidade',
                }))}
                escolha={escolha}
                aoMudar={(nova) => aoMudar((atual) => ({ ...atual, escolha: nova }))}
                erro={unidadeConferida === chave ? validarQuemLiberou(escolha) : null}
              />
            ) : (
              <p className={styles.dica}>Os moradores aparecem aqui depois de escolher a unidade.</p>
            )}
            <AvisoDeFalha falha={falha} />
            <div className={styles.botoes} data-revela>
              <Botao tamanho="lg" larguraTotal icone={LogIn} carregando={enviando || conferindo} onClick={confirmar}>
                Registrar entrada
              </Botao>
              <Botao
                variante="secondary"
                tamanho="lg"
                larguraTotal
                icone={X}
                onClick={() => {
                  if (cadastroCompleto()) setNegando(true);
                }}
              >
                Não pode entrar
              </Botao>
            </div>
          </>
        )}
      </Passo>
    </>
  );
}
