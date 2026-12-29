import { useId, useState } from 'react';
import { CalendarCheck, Check, CircleAlert, ShieldCheck } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Alternador } from '@/components/ui/Alternador';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoData } from '@/components/ui/CampoData';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { EscolhaDeDias } from '@/components/ui/EscolhaDeDias';
import { Seletor } from '@/components/ui/Seletor';
import { SeletorDeUnidade } from '@/components/ui/SeletorDeUnidade';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useEnvio } from '@/hooks/useEnvio';
import {
  DIAS_A_FRENTE,
  autorizacaoVazia,
  mesmosDados,
  montarAutorizacao,
  preencherAutorizacao,
  resumirAutorizacao,
  resumirMudanca,
  validarAutorizacao,
} from '@/regras/regrasDeAcesso';
import type { ErrosDaAutorizacao, FormularioDeAutorizacao } from '@/regras/regrasDeAcesso';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import type { BloqueioResponseDTO, UnidadeResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO, ValidadeAutorizacao } from '@/types/dto/portaria';
import type { AutorizarRequestDTO } from '@/types/dto/regrasDeAcesso';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { somarDias } from '@/utils/datas';
import { mesmoNome } from '@/utils/mesmaPessoa';
import styles from './Autorizacoes.module.css';

const OUTRA_PESSOA = 'outra-pessoa';
const ORDEM_DOS_CAMPOS = ['nome', 'placa', 'unidade', 'quemPediu', 'fim', 'dias'] as const;

const QUANDO: { valor: ValidadeAutorizacao['tipo']; rotulo: string }[] = [
  { valor: 'UM_DIA', rotulo: 'Um dia' },
  { valor: 'PERIODO', rotulo: 'Período' },
  { valor: 'DIAS_DA_SEMANA', rotulo: 'Dias da semana' },
];

interface PainelAutorizarProps {
  unidades: UnidadeResponseDTO[];
  bloqueios: BloqueioResponseDTO[];
  hoje: string;
  autorizacao?: AutorizacaoResponseDTO;
  aoEnviar: (dados: AutorizarRequestDTO) => Promise<void>;
  aoManter?: () => void;
}

export function PainelAutorizar({ unidades, bloqueios, hoje, autorizacao, aoEnviar, aoManter }: PainelAutorizarProps) {
  const prefixo = useId();
  const estreita = useConsultaMidia('(max-width: 479px)');
  const [formulario, setFormulario] = useState(() =>
    autorizacao ? preencherAutorizacao(autorizacao, hoje) : autorizacaoVazia(hoje),
  );
  const [tentou, setTentou] = useState<Partial<Record<keyof ErrosDaAutorizacao, boolean>>>({});
  const { enviando, falhou, enviar } = useEnvio();

  const { nome, placa, unidade, quemPediu, quando, dia, inicio, fim, dias } = formulario;
  const chave = unidade && chaveDaUnidade(unidade);
  const destino = unidades.find((candidata) => chaveDaUnidade(candidata.unidade) === chave) ?? null;
  const moradores = destino?.moradores ?? [];
  const [outraPessoa, setOutraPessoa] = useState(
    () => quemPediu !== '' && !moradores.some((morador) => morador.nome === quemPediu),
  );

  const erros = validarAutorizacao(formulario, bloqueios);
  const erroDe = (campo: keyof ErrosDaAutorizacao) => (tentou[campo] ? erros[campo] : undefined);
  const mudar = (mudanca: Partial<FormularioDeAutorizacao>) => setFormulario((atual) => ({ ...atual, ...mudanca }));

  const dados = montarAutorizacao(formulario);
  const mudanca = dados && autorizacao ? resumirMudanca(autorizacao.validade, dados.validade, hoje) : null;
  const nomeBloqueado = nome.trim() !== '' && bloqueios.some((bloqueio) => mesmoNome(bloqueio.nome, capitalizarNome(nome)));
  const ultimoDia = somarDias(hoje, DIAS_A_FRENTE);
  const primeiroInicio =
    autorizacao?.validade.tipo === 'PERIODO' && autorizacao.validade.inicio < hoje ? autorizacao.validade.inicio : hoje;

  const escolherUnidade = (escolhida: UnidadeResponseDTO) => {
    const [unico, segundo] = escolhida.moradores;
    setOutraPessoa(!unico);
    mudar({ unidade: escolhida.unidade, quemPediu: unico && !segundo ? unico.nome : '' });
  };
  const escolherQuemPediu = (valor: string) => {
    setOutraPessoa(valor === OUTRA_PESSOA);
    mudar({ quemPediu: valor === OUTRA_PESSOA ? '' : valor });
  };

  const escolherQuando = (novo: ValidadeAutorizacao['tipo']) => {
    setTentou((atual) => ({ ...atual, fim: false, dias: false }));
    mudar({ quando: novo });
  };

  const confirmar = () => {
    setTentou(Object.fromEntries(ORDEM_DOS_CAMPOS.map((campo) => [campo, true])));
    const primeiro = ORDEM_DOS_CAMPOS.find((campo) => erros[campo]);
    if (primeiro || !dados) {
      const campo = primeiro === 'quemPediu' && outraPessoa ? 'outra' : primeiro;
      document.getElementById(`${prefixo}-${campo}`)?.focus();
      return;
    }
    const prontos = { ...dados, quemPediu: outraPessoa ? capitalizarNome(dados.quemPediu) : dados.quemPediu };
    if (autorizacao && mesmosDados(autorizacao, prontos)) aoManter?.();
    else enviar(() => aoEnviar(prontos));
  };

  return (
    <>
      <div className={styles.par}>
        <CampoTexto
          id={`${prefixo}-nome`}
          rotulo="Nome"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          spellCheck={false}
          erro={erroDe('nome')}
          value={nome}
          onChange={(evento) => mudar({ nome: evento.target.value })}
        />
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
          value={placa}
          onChange={(evento) => mudar({ placa: evento.target.value.toUpperCase() })}
          onBlur={() => setTentou((atual) => ({ ...atual, placa: true }))}
        />
      </div>
      {nomeBloqueado ? (
        <Aviso tom="negativo" compacto icone={CircleAlert} titulo="Existe um bloqueio com esse nome" role="status">
          Enquanto ele valer, a portaria não libera a entrada, mesmo com autorização.
        </Aviso>
      ) : null}
      <div className={styles.par}>
        <SeletorDeUnidade
          idCampo={`${prefixo}-unidade`}
          rotulo="Unidade"
          textoVazio="Escolha"
          unidades={unidades}
          escolhida={destino}
          erro={erroDe('unidade')}
          aoEscolher={escolherUnidade}
        />
        <Seletor
          id={`${prefixo}-quemPediu`}
          rotulo="Quem pediu"
          opcoes={[
            ...moradores.map((morador) => ({ valor: morador.nome, rotulo: morador.nome })),
            { valor: OUTRA_PESSOA, rotulo: 'Outra pessoa' },
          ]}
          valor={outraPessoa ? OUTRA_PESSOA : quemPediu || null}
          textoVazio={destino ? 'Escolha' : estreita ? '—' : 'Sem unidade'}
          desabilitado={!destino}
          erro={outraPessoa ? undefined : erroDe('quemPediu')}
          aoMudar={escolherQuemPediu}
        />
      </div>
      {outraPessoa ? (
        <CampoTexto
          id={`${prefixo}-outra`}
          rotulo="Nome de quem pediu"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          erro={erroDe('quemPediu')}
          value={quemPediu}
          onChange={(evento) => mudar({ quemPediu: evento.target.value })}
        />
      ) : null}
      <div className={styles.quando}>
        <span aria-hidden="true">Quando vale</span>
        <Alternador rotulo="Quando vale" opcoes={QUANDO} valor={quando} aoMudar={escolherQuando} />
      </div>
      {quando === 'UM_DIA' ? (
        <CampoData
          id={`${prefixo}-dia`}
          rotulo="Dia"
          valor={dia}
          primeiroDia={hoje}
          ultimoDia={ultimoDia}
          hoje={hoje}
          calendarioAEsquerda
          aoMudar={(novo) => mudar({ dia: novo })}
        />
      ) : null}
      {quando === 'PERIODO' ? (
        <div className={styles.par}>
          <CampoData
            id={`${prefixo}-inicio`}
            rotulo="Começa em"
            valor={inicio}
            primeiroDia={primeiroInicio}
            ultimoDia={ultimoDia}
            hoje={hoje}
            calendarioAEsquerda
            aoMudar={(novo) => mudar({ inicio: novo, fim: fim && fim >= novo ? fim : null })}
          />
          <CampoData
            id={`${prefixo}-fim`}
            rotulo="Termina em"
            valor={fim}
            primeiroDia={inicio > hoje ? inicio : hoje}
            ultimoDia={ultimoDia}
            hoje={hoje}
            erro={erroDe('fim')}
            aoMudar={(novo) => mudar({ fim: novo })}
          />
        </div>
      ) : null}
      {quando === 'DIAS_DA_SEMANA' ? (
        <EscolhaDeDias
          id={`${prefixo}-dias`}
          rotulo="Dias da semana"
          dias={dias}
          erro={erroDe('dias')}
          aoMudar={(novos) => mudar({ dias: novos })}
        />
      ) : null}
      {dados ? (
        <p className={styles.resumo}>
          <CalendarCheck size={20} strokeWidth={2} aria-hidden="true" />
          <span>
            {resumirAutorizacao(dados, hoje)} {mudanca}
          </span>
        </p>
      ) : null}
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <Botao
        className={styles.confirmar}
        tamanho="lg"
        larguraTotal
        icone={autorizacao ? Check : ShieldCheck}
        carregando={enviando}
        onClick={confirmar}
      >
        {autorizacao ? 'Salvar mudanças' : 'Autorizar visitante'}
      </Botao>
    </>
  );
}
