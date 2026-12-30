import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { RegistroConcluido } from '@/components/consulta/RegistroConcluido';
import { useRegistroNaPortaria } from '@/hooks/useRegistroNaPortaria';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { pessoaEscolhida } from '@/regras/escolhaDePessoa';
import {
  ENTRADA_VAZIA,
  autorizacaoEmUso,
  dicaDaUnidade,
  escolherUnidade,
  passoDepoisDeQuemE,
  preencherComPessoa,
  resumirHistorico,
} from '@/regras/preenchimentoDaEntrada';
import type { EstadoDaEntrada, FormularioDeEntrada, PassoDaEntrada } from '@/regras/preenchimentoDaEntrada';
import { validarCadastro, validarQuemLiberou } from '@/regras/validacaoEntrada';
import type { ErrosDoCadastro } from '@/regras/validacaoEntrada';
import { buscarPessoaAutorizada, reconhecerPessoa } from '@/services/consultaService';
import type { PessoaConsultadaResponseDTO, UnidadeResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO, TipoPessoa } from '@/types/dto/portaria';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { formatarPlaca } from '@/utils/placas';
import { BarraDePassos } from './BarraDePassos';
import { ParaOndeVai } from './ParaOndeVai';
import { PodeEntrar } from './PodeEntrar';
import { QuemE } from './QuemE';
import styles from './Registro.module.css';

type CampoDeQuemE = 'nome' | 'placa' | 'documento';

const CAMPOS_DE_QUEM_E: CampoDeQuemE[] = ['nome', 'placa', 'documento'];

interface RegistroEmPassosProps {
  tipo: TipoPessoa;
  unidades: UnidadeResponseDTO[];
  esperados: AutorizacaoResponseDTO[];
  estado: EstadoDaEntrada;
  ehHomonimo: boolean;
  registro: VisitaResponseDTO | null;
  aoMudar: Dispatch<SetStateAction<EstadoDaEntrada>>;
  aoReconhecer: (pessoa: PessoaConsultadaResponseDTO | null) => void;
  aoRegistrar: (visita: VisitaResponseDTO) => void;
  aoRegistrarOutra: () => void;
}

export function RegistroEmPassos({
  tipo,
  unidades,
  esperados,
  estado,
  ehHomonimo,
  registro,
  aoMudar,
  aoReconhecer,
  aoRegistrar,
  aoRegistrarOutra,
}: RegistroEmPassosProps) {
  const cartao = useRef<HTMLDivElement>(null);
  const [passo, setPasso] = useState<PassoDaEntrada>(() => (autorizacaoEmUso(estado) ? 2 : 0));
  const [voltando, setVoltando] = useState(false);
  const [tentou, setTentou] = useState<Partial<Record<CampoDeQuemE, boolean>>>({});
  const [confirmada, setConfirmada] = useState<{ nome: string; chave: string } | null>(null);
  const [conferindo, setConferindo] = useState(false);
  const [conferiuQuemLiberou, setConferiuQuemLiberou] = useState(false);
  const { enviando, falha, registrar, negar } = useRegistroNaPortaria(aoRegistrar);
  const passoComFoco = useRef(passo);

  useEffect(() => {
    if (passoComFoco.current === passo) return;
    passoComFoco.current = passo;
    const alvo =
      cartao.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      cartao.current?.querySelector<HTMLElement>('[data-foco]');
    alvo?.focus({ preventScroll: true });
    cartao.current?.scrollIntoView({ block: 'nearest' });
  }, [passo]);

  const { formulario, pessoa, escolha } = estado;
  const ehEntregador = tipo === 'ENTREGADOR';
  const chave = formulario.unidade && chaveDaUnidade(formulario.unidade);
  const destino = unidades.find(({ unidade }) => chaveDaUnidade(unidade) === chave) ?? null;
  const autorizacao = autorizacaoEmUso(estado);
  const nome = capitalizarNome(formulario.nome);

  const todosOsErros = validarCadastro({ ...formulario, documento: ehEntregador ? '' : formulario.documento });
  const errosVisiveis: ErrosDoCadastro = Object.fromEntries(
    CAMPOS_DE_QUEM_E.filter((campo) => tentou[campo]).map((campo) => [campo, todosOsErros[campo]]),
  );

  const irPara = (novo: PassoDaEntrada) => {
    setVoltando(novo < passo);
    setPasso(novo);
  };
  const mudar = (mudanca: Partial<FormularioDeEntrada>) =>
    aoMudar((atual) => ({ ...atual, formulario: { ...atual.formulario, ...mudanca } }));

  const conferirQuemE = () => {
    setTentou({ nome: true, placa: true, documento: true });
    return !CAMPOS_DE_QUEM_E.some((campo) => todosOsErros[campo]);
  };

  const focarNoErro = () =>
    requestAnimationFrame(() => cartao.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());

  const achouBloqueio = async () => {
    setConferindo(true);
    const encontrada = await reconhecerPessoa(nome).catch(() => null);
    setConferindo(false);
    const bloqueada = encontrada?.status === 'BLOQUEADO' && !ehHomonimo;
    if (bloqueada) aoReconhecer(encontrada);
    return { bloqueada, encontrada: ehHomonimo ? null : encontrada };
  };

  const continuar = async () => {
    if (!conferirQuemE()) {
      focarNoErro();
      return;
    }
    const { bloqueada, encontrada } = await achouBloqueio();
    if (bloqueada) return;
    const preenchido = preencherComPessoa(estado, encontrada);
    aoMudar(preenchido);
    const jaConfirmada = confirmada?.nome === normalizarTexto(nome) ? confirmada.chave : null;
    irPara(passoDepoisDeQuemE(preenchido, jaConfirmada));
  };

  const escolherEsperado = async (idAutorizacao: number) => {
    const autorizada = await buscarPessoaAutorizada(idAutorizacao).catch(() => null);
    if (!autorizada) return;
    if (autorizada.status === 'BLOQUEADO') {
      mudar({ nome: autorizada.nome });
      aoReconhecer(autorizada);
      return;
    }
    const vazia = { ...ENTRADA_VAZIA, formulario: { ...ENTRADA_VAZIA.formulario, nome: autorizada.nome } };
    aoMudar(preencherComPessoa(vazia, autorizada));
    setTentou({});
    irPara(2);
  };

  const escolherDestino = ({ unidade }: UnidadeResponseDTO) => {
    aoMudar((atual) => escolherUnidade(atual, unidade));
    setConfirmada({ nome: normalizarTexto(nome), chave: chaveDaUnidade(unidade) });
    setConferiuQuemLiberou(false);
    irPara(2);
  };

  const dados = {
    nome,
    tipo,
    empresa: ehEntregador ? formulario.empresa.trim() || null : null,
    placa: formulario.placa.trim() ? formatarPlaca(formulario.placa) : null,
    documento: ehEntregador ? null : formulario.documento.trim() || null,
    unidade: formulario.unidade,
  };

  const deixarEntrar = async () => {
    if (conferindo || !formulario.unidade) return;
    if (!conferirQuemE()) {
      irPara(0);
      return;
    }
    const liberadoPor = pessoaEscolhida(escolha);
    if (!liberadoPor) {
      setConferiuQuemLiberou(true);
      const campo = escolha.outraPessoa ? '[role="radiogroup"] input:not([type="radio"])' : '[role="radiogroup"] input';
      cartao.current?.querySelector<HTMLInputElement>(campo)?.focus();
      return;
    }
    const { bloqueada } = await achouBloqueio();
    if (bloqueada) return;
    registrar({ ...dados, unidade: formulario.unidade, liberadoPor, idAutorizacao: autorizacao?.id ?? null });
  };

  const naoDeixarEntrar = (motivo: string | null) => {
    if (conferirQuemE()) negar({ ...dados, motivo });
    else irPara(0);
  };

  return (
    <div className={styles.registro}>
      <BarraDePassos
        atual={passo}
        terminou={registro !== null}
        negada={registro?.negada}
        respostas={[
          nome,
          destino ? formatarUnidade(destino.unidade) : '',
          registro?.negada ? 'Não entrou' : (registro?.morador ?? ''),
        ]}
        aoMudar={enviando ? undefined : irPara}
      />
      <div ref={cartao} className={styles.cartao}>
        <div
          key={registro ? 'feito' : passo}
          className={juntarClasses(styles.conteudo, voltando && styles.voltando, registro && styles.feito)}
        >
          {registro ? (
            <RegistroConcluido registro={registro} aoRegistrarOutra={aoRegistrarOutra} />
          ) : passo === 0 ? (
            <QuemE
              tipo={tipo}
              formulario={formulario}
              erros={errosVisiveis}
              reconhecida={pessoa !== null}
              historico={pessoa ? resumirHistorico(pessoa, AGORA_FICTICIO) : null}
              ehHomonimo={ehHomonimo}
              esperados={esperados}
              conferindo={conferindo}
              aoMudar={mudar}
              aoSairDoCampo={(campo) => setTentou((atual) => ({ ...atual, [campo]: true }))}
              aoEscolherEsperado={escolherEsperado}
              aoContinuar={continuar}
            />
          ) : passo === 1 || !destino ? (
            <ParaOndeVai
              unidades={unidades}
              escolhida={destino}
              dica={dicaDaUnidade(estado)}
              aoEscolher={escolherDestino}
            />
          ) : (
            <PodeEntrar
              nome={nome}
              tipo={tipo}
              empresa={formulario.empresa}
              destino={destino}
              autorizacao={autorizacao}
              escolha={escolha}
              erroDaEscolha={conferiuQuemLiberou ? validarQuemLiberou(escolha) : null}
              falha={falha}
              enviando={enviando || conferindo}
              aoMudarEscolha={(nova) => aoMudar((atual) => ({ ...atual, escolha: nova }))}
              aoDeixarEntrar={deixarEntrar}
              aoNegar={naoDeixarEntrar}
            />
          )}
        </div>
      </div>
    </div>
  );
}
