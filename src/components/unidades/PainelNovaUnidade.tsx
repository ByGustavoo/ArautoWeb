import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Building2, CircleAlert, CircleCheck, House, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Alternador } from '@/components/ui/Alternador';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { Ficha } from '@/components/ui/Ficha';
import { useEnvio } from '@/hooks/useEnvio';
import {
  TAMANHO_MAXIMO_DAS_VAGAS,
  TAMANHO_MAXIMO_DO_RAMAL,
  avisarVagasRepetidas,
  separarVagas,
} from '@/regras/moradia';
import {
  TAMANHO_MAXIMO_DO_BLOCO,
  TAMANHO_MAXIMO_DO_NUMERO,
  UNIDADE_VAZIA,
  acharRepetida,
  listarBlocos,
  prepararUnidade,
  ramalDoFormulario,
  validarUnidade,
} from '@/regras/unidades';
import type { ErrosDaUnidade, FormularioDeUnidade } from '@/regras/unidades';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import { caminhoDaUnidade } from '@/routes/caminhos';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { CadastrarUnidadeRequestDTO } from '@/types/dto/unidades';
import type { Unidade } from '@/types/unidade';
import { formatarTelefone, telefoneValido } from '@/utils/telefone';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { AvisoDeVagas } from './AvisoDeVagas';
import styles from './Unidades.module.css';

const TIPOS = [
  { valor: 'APARTAMENTO' as const, rotulo: 'Apartamento', icone: Building2 },
  { valor: 'CASA' as const, rotulo: 'Casa', icone: House },
];
const ORDEM_DOS_CAMPOS = ['bloco', 'numero', 'ramal', 'titular', 'telefone'] as const;

type Tentativas = Partial<Record<keyof ErrosDaUnidade, boolean>>;

const soNumeros = (texto: string) => texto.replace(/\D/g, '');

interface PainelNovaUnidadeProps {
  unidades: UnidadeResponseDTO[];
  inicial: Pick<FormularioDeUnidade, 'tipo' | 'bloco'>;
  aoCadastrar: (dados: CadastrarUnidadeRequestDTO) => Promise<UnidadeResponseDTO>;
  aoDestacar: (unidade: Unidade | null) => void;
  aoFechar: () => void;
}

export function PainelNovaUnidade({ unidades, inicial, aoCadastrar, aoDestacar, aoFechar }: PainelNovaUnidadeProps) {
  const prefixo = useId();
  const navegar = useNavigate();
  const titulo = useRef<HTMLHeadingElement>(null);
  const aviso = useRef<HTMLDivElement>(null);
  const [formulario, setFormulario] = useState<FormularioDeUnidade>({ ...UNIDADE_VAZIA, ...inicial });
  const [outroBloco, setOutroBloco] = useState(false);
  const [tentou, setTentou] = useState<Tentativas>({});
  const [cadastrada, setCadastrada] = useState<UnidadeResponseDTO | null>(null);
  const { enviando, falhou, enviar } = useEnvio();

  const { tipo, bloco, numero, vagas, titular, telefone } = formulario;
  const ramal = ramalDoFormulario(formulario);
  const erros = validarUnidade(formulario, unidades);
  const erroDe = (campo: keyof ErrosDaUnidade) => (tentou[campo] ? erros[campo] : undefined);
  const erroDoNumero = erroDe('numero');
  const erroDoRamal = erroDe('ramal') ?? (tentou.numero && ramal ? erros.ramal : undefined);
  const repetida = !cadastrada && erroDoNumero ? acharRepetida(formulario, unidades) : null;
  const idDaRepetida = repetida ? formatarUnidade(repetida.unidade) : null;

  const mudar = (mudanca: Partial<FormularioDeUnidade>) => setFormulario((atual) => ({ ...atual, ...mudanca }));
  const tentar = (campo: keyof ErrosDaUnidade) => setTentou((atual) => ({ ...atual, [campo]: true }));

  useEffect(() => {
    if (cadastrada) aviso.current?.focus({ preventScroll: true });
    else titulo.current?.focus({ preventScroll: true });
  }, [cadastrada]);

  useEffect(() => {
    if (!cadastrada) aoDestacar(repetida?.unidade ?? null);
  }, [idDaRepetida, cadastrada]);

  const escolherTipo = (novo: FormularioDeUnidade['tipo']) => {
    setTentou({});
    mudar({ tipo: novo, numero: '', ramal: null });
  };
  const escolherBloco = (novo: string) => {
    setOutroBloco(false);
    mudar({ bloco: novo, ramal: null });
  };
  const escolherOutro = () => {
    setOutroBloco(true);
    setTentou((atual) => ({ ...atual, bloco: false }));
    mudar({ bloco: '', ramal: null });
  };

  const confirmar = () => {
    setTentou(Object.fromEntries(ORDEM_DOS_CAMPOS.map((campo) => [campo, true])));
    const dados = prepararUnidade(formulario, unidades);
    if (!dados) {
      const primeiro = ORDEM_DOS_CAMPOS.find((campo) => erros[campo]);
      const grupo = document.getElementById(`${prefixo}-${primeiro}`);
      (grupo?.querySelector('button') ?? grupo)?.focus();
      return;
    }
    enviar(async () => setCadastrada(await aoCadastrar(dados)));
  };

  const cadastrarOutra = () => {
    setFormulario({ ...UNIDADE_VAZIA, tipo, bloco: bloco.trim().toUpperCase() });
    setOutroBloco(false);
    setTentou({});
    setCadastrada(null);
  };

  const topo = (
    <header className={styles.topoDoPainel}>
      <h2 ref={titulo} tabIndex={-1}>
        Nova unidade
      </h2>
      <button type="button" className={styles.fechar} aria-label="Fechar o cadastro" onClick={aoFechar}>
        <X size={20} strokeWidth={2} aria-hidden="true" />
      </button>
    </header>
  );

  if (cadastrada) {
    const nome = formatarUnidade(cadastrada.unidade);
    const dono = cadastrada.moradores[0]?.nome;
    return (
      <>
        {topo}
        <Aviso ref={aviso} tom="positivo" icone={CircleCheck} titulo={`${nome} cadastrada`} role="status">
          <p>
            {dono ? `${dono} é titular.` : 'Ainda não tem titular.'} O ramal é {cadastrada.ramal}.
          </p>
        </Aviso>
        <p className={styles.proximoPasso}>
          Na página da unidade você cadastra {dono ? 'os outros moradores' : 'o titular, os outros moradores'} e os
          veículos.
        </p>
        <div className={styles.depois}>
          <Botao tamanho="lg" larguraTotal icone={ArrowRight} onClick={() => navegar(caminhoDaUnidade(cadastrada.unidade))}>
            Abrir {nome}
          </Botao>
          <Botao variante="secondary" tamanho="lg" larguraTotal icone={Plus} onClick={cadastrarOutra}>
            Cadastrar outra
          </Botao>
        </div>
      </>
    );
  }

  const erroDoPar = [
    { id: `${prefixo}-numero-erro`, texto: erroDoNumero },
    { id: `${prefixo}-ramal-erro`, texto: erroDoRamal },
  ].filter(({ texto }) => texto);

  return (
    <form
      className={styles.formulario}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault();
        if (!enviando) confirmar();
      }}
    >
      {topo}
      <Alternador rotulo="Tipo de unidade" opcoes={TIPOS} valor={tipo} aoMudar={escolherTipo} />
      {tipo === 'APARTAMENTO' ? (
        <div className={styles.bloco}>
          <div className={styles.rotulos}>
            <span id={`${prefixo}-rotulo-do-bloco`}>Bloco</span>
            {erroDe('bloco') && !outroBloco ? (
              <p className={styles.erro} id={`${prefixo}-bloco-erro`}>
                <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
                {erroDe('bloco')}
              </p>
            ) : null}
          </div>
          <div
            className={styles.fichas}
            id={outroBloco ? undefined : `${prefixo}-bloco`}
            role="group"
            aria-labelledby={`${prefixo}-rotulo-do-bloco`}
            aria-describedby={erroDe('bloco') && !outroBloco ? `${prefixo}-bloco-erro` : undefined}
          >
            {[...new Set([...listarBlocos(unidades), ...(bloco && !outroBloco ? [bloco] : [])])].map((opcao) => (
              <Ficha
                key={opcao}
                rotulo={opcao}
                marcada={!outroBloco && bloco === opcao}
                aoClicar={() => escolherBloco(opcao)}
              />
            ))}
            <Ficha rotulo="Outro" marcada={outroBloco} aoClicar={escolherOutro} />
          </div>
          {outroBloco ? (
            <CampoTexto
              id={`${prefixo}-bloco`}
              rotulo="Nome do bloco"
              maxLength={TAMANHO_MAXIMO_DO_BLOCO}
              autoComplete="off"
              autoCapitalize="characters"
              autoFocus
              erro={erroDe('bloco') ? 'Digite o nome do bloco.' : undefined}
              value={bloco}
              onChange={(evento) => mudar({ bloco: evento.target.value.replace(/[^\p{L}\d]/gu, '').toUpperCase() })}
            />
          ) : null}
        </div>
      ) : null}
      <div>
        <div className={styles.par}>
          <CampoTexto
            id={`${prefixo}-numero`}
            rotulo={tipo === 'CASA' ? 'Número da casa' : 'Apartamento'}
            inputMode="numeric"
            maxLength={TAMANHO_MAXIMO_DO_NUMERO}
            autoComplete="off"
            invalido={Boolean(erroDoNumero)}
            aria-describedby={erroDoNumero ? `${prefixo}-numero-erro` : undefined}
            value={numero}
            onChange={(evento) => mudar({ numero: soNumeros(evento.target.value) })}
            onBlur={() => numero && tentar('numero')}
          />
          <CampoTexto
            id={`${prefixo}-ramal`}
            rotulo="Ramal"
            inputMode="numeric"
            maxLength={TAMANHO_MAXIMO_DO_RAMAL}
            autoComplete="off"
            invalido={Boolean(erroDoRamal)}
            aria-describedby={erroDoRamal ? `${prefixo}-ramal-erro` : undefined}
            value={ramal}
            onChange={(evento) => mudar({ ramal: soNumeros(evento.target.value) })}
            onBlur={() => (ramal ? tentar('ramal') : mudar({ ramal: null }))}
          />
        </div>
        <div aria-live="polite">
          {erroDoPar.map(({ id, texto }) => (
            <p key={id} id={id} className={styles.erro}>
              <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
              {texto}
            </p>
          ))}
        </div>
      </div>
      <CampoTexto
        id={`${prefixo}-vagas`}
        rotulo="Vagas"
        opcional
        maxLength={TAMANHO_MAXIMO_DAS_VAGAS}
        autoComplete="off"
        value={vagas}
        onChange={(evento) => mudar({ vagas: evento.target.value })}
      />
      <AvisoDeVagas texto={avisarVagasRepetidas(separarVagas(vagas), unidades)} />
      <CampoTexto
        id={`${prefixo}-titular`}
        rotulo="Titular"
        opcional
        maxLength={TAMANHO_MAXIMO_DO_NOME}
        autoComplete="off"
        spellCheck={false}
        erro={erroDe('titular')}
        value={titular}
        onChange={(evento) => mudar({ titular: evento.target.value })}
        onBlur={() => titular.trim() && tentar('titular')}
      />
      <CampoTexto
        id={`${prefixo}-telefone`}
        rotulo="Telefone do titular"
        opcional
        type="tel"
        maxLength={20}
        autoComplete="off"
        erro={erroDe('telefone')}
        value={telefone}
        onChange={(evento) => mudar({ telefone: evento.target.value })}
        onBlur={() => {
          if (telefoneValido(telefone)) mudar({ telefone: formatarTelefone(telefone) });
          if (telefone) tentar('telefone');
        }}
      />
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <div className={styles.acoes}>
        <Botao variante="secondary" tamanho="lg" onClick={aoFechar}>
          Cancelar
        </Botao>
        <Botao type="submit" tamanho="lg" carregando={enviando}>
          Cadastrar unidade
        </Botao>
      </div>
    </form>
  );
}
