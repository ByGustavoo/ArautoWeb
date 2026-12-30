import { useId, useRef, useState } from 'react';
import { CircleAlert, LogIn, Phone, X } from 'lucide-react';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { SeletorDeUnidade } from '@/components/ui/SeletorDeUnidade';
import { useRegistroNaPortaria } from '@/hooks/useRegistroNaPortaria';
import { NINGUEM_ESCOLHIDO, pessoaEscolhida } from '@/regras/escolhaDePessoa';
import { TAMANHO_MAXIMO_DO_NOME, validarCadastro, validarQuemLiberou } from '@/regras/validacaoEntrada';
import type { CadastroRapido } from '@/regras/validacaoEntrada';
import type { PessoaConsultadaResponseDTO, UnidadeResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { formatarPlaca } from '@/utils/placas';
import { AvisoDeFalha } from './AvisoDeFalha';
import { ConfirmarComMorador } from './ConfirmarComMorador';
import { EntradaNegada } from './EntradaNegada';
import { NOME_PENDENTE } from './pessoaNova';
import styles from './Cracha.module.css';

interface AcaoNovoProps {
  pessoa: PessoaConsultadaResponseDTO;
  unidades: UnidadeResponseDTO[];
  bloqueadaComMesmoNome: boolean;
  aoRegistrar: (visita: VisitaResponseDTO) => void;
}

const ORDEM_DOS_CAMPOS = ['nome', 'unidade', 'placa', 'documento'] as const;

export function AcaoNovo({ pessoa, unidades, bloqueadaComMesmoNome, aoRegistrar }: AcaoNovoProps) {
  const prefixo = useId();
  const area = useRef<HTMLDivElement>(null);
  const [cadastro, setCadastro] = useState<CadastroRapido>({
    nome: pessoa.nome === NOME_PENDENTE ? '' : pessoa.nome,
    placa: pessoa.placa ?? '',
    documento: pessoa.documento ?? '',
    unidade: null,
  });
  const [destino, setDestino] = useState<UnidadeResponseDTO | null>(null);
  const [escolha, setEscolha] = useState(NINGUEM_ESCOLHIDO);
  const [tentou, setTentou] = useState<Partial<Record<keyof CadastroRapido, boolean>>>({});
  const [conferiu, setConferiu] = useState(false);
  const [negando, setNegando] = useState(false);
  const { enviando, falha, registrar, negar } = useRegistroNaPortaria(aoRegistrar);

  const todosOsErros = validarCadastro(cadastro);
  const erroDe = (campo: keyof CadastroRapido) => (tentou[campo] ? todosOsErros[campo] : undefined);
  const mudar = (mudanca: Partial<CadastroRapido>) => setCadastro((atual) => ({ ...atual, ...mudanca }));
  const conferirAoSair = (campo: 'placa' | 'documento') => () => setTentou((atual) => ({ ...atual, [campo]: true }));

  const dados = {
    nome: capitalizarNome(cadastro.nome),
    tipo: 'VISITANTE' as const,
    empresa: null,
    placa: cadastro.placa.trim() ? formatarPlaca(cadastro.placa) : null,
    documento: cadastro.documento.trim() || null,
  };

  const cadastroCompleto = () => {
    setTentou({ nome: true, unidade: true, placa: true, documento: true });
    const primeiro = ORDEM_DOS_CAMPOS.find((campo) => todosOsErros[campo]);
    if (primeiro) area.current?.querySelector<HTMLInputElement>(`[id="${prefixo}-${primeiro}"]`)?.focus();
    return !primeiro;
  };

  const confirmar = () => {
    setConferiu(true);
    const liberadoPor = pessoaEscolhida(escolha);
    if (!cadastroCompleto() || !destino || !liberadoPor) return;
    registrar({ ...dados, unidade: destino.unidade, liberadoPor, idAutorizacao: null });
  };

  if (negando) {
    return (
      <EntradaNegada
        enviando={enviando}
        aoNegar={(motivo) => negar({ ...dados, unidade: cadastro.unidade, motivo })}
        aoVoltar={() => setNegando(false)}
      />
    );
  }

  return (
    <div className={styles.acao} ref={area}>
      <h2>Cadastro rápido</h2>
      {bloqueadaComMesmoNome ? (
        <Aviso tom="negativo" icone={CircleAlert} titulo="Existe uma pessoa bloqueada com esse nome">
          <p>Confira o documento antes de registrar.</p>
        </Aviso>
      ) : null}
      <div className={styles.campos}>
        <CampoTexto
          id={`${prefixo}-nome`}
          rotulo="Nome completo"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          spellCheck={false}
          erro={erroDe('nome')}
          value={cadastro.nome}
          onChange={(evento) => mudar({ nome: evento.target.value })}
        />
        <SeletorDeUnidade
          idCampo={`${prefixo}-unidade`}
          rotulo="Unidade de destino"
          unidades={unidades}
          escolhida={destino}
          erro={erroDe('unidade')}
          aoEscolher={(escolhida) => {
            setDestino(escolhida);
            setEscolha(NINGUEM_ESCOLHIDO);
            setConferiu(false);
            mudar({ unidade: escolhida.unidade });
          }}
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
          value={cadastro.placa}
          onChange={(evento) => mudar({ placa: evento.target.value.toUpperCase() })}
          onBlur={conferirAoSair('placa')}
        />
        <CampoTexto
          id={`${prefixo}-documento`}
          rotulo="RG ou CPF"
          opcional
          placeholder="Número do documento"
          maxLength={18}
          autoComplete="off"
          erro={erroDe('documento')}
          value={cadastro.documento}
          onChange={(evento) => mudar({ documento: evento.target.value })}
          onBlur={conferirAoSair('documento')}
        />
      </div>
      {destino ? (
        <ConfirmarComMorador
          destino={destino}
          escolha={escolha}
          aoMudar={setEscolha}
          erro={conferiu ? validarQuemLiberou(escolha) : null}
        />
      ) : (
        <Aviso tom="neutro" icone={Phone} titulo="Escolha a unidade para ver o ramal e quem mora lá" />
      )}
      <AvisoDeFalha falha={falha} />
      <div className={styles.botoes}>
        <Botao tamanho="lg" icone={LogIn} carregando={enviando} onClick={confirmar}>
          Registrar entrada
        </Botao>
        <Botao
          variante="secondary"
          tamanho="lg"
          icone={X}
          onClick={() => {
            if (cadastroCompleto()) setNegando(true);
          }}
        >
          Não pode entrar
        </Botao>
      </div>
    </div>
  );
}
