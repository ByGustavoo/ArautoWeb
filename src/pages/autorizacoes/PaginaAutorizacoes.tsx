import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Ban, CircleCheck, LockOpen, Pencil, Search, ShieldCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CancelarAutorizacao, VerBloqueio } from '@/components/autorizacoes/FichaDaRegra';
import { ListaDeRegras, RegrasCarregando, chaveDaRegra, idDoMenu } from '@/components/autorizacoes/ListaDeRegras';
import { PainelAutorizar } from '@/components/autorizacoes/PainelAutorizar';
import { PainelBloquear } from '@/components/autorizacoes/PainelBloquear';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Alternador } from '@/components/ui/Alternador';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Cartao } from '@/components/ui/Cartao';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { Ficha } from '@/components/ui/Ficha';
import type { AcaoDoMenu } from '@/components/ui/MenuDeAcoes';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useSessao } from '@/providers/ProvedorSessao';
import { filtrarRegras, ordenarRegras, resumirAutorizacao } from '@/regras/regrasDeAcesso';
import type { FiltroDeRegras, RegraDeAcesso } from '@/regras/regrasDeAcesso';
import { caminhoDaConsulta } from '@/routes/caminhos';
import {
  autorizar,
  bloquear,
  buscarRegrasDeAcesso,
  cancelarAutorizacao,
  desbloquear,
  editarAutorizacao,
} from '@/services/regrasDeAcessoService';
import type { RegrasDeAcessoResponseDTO } from '@/types/dto/regrasDeAcesso';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaAutorizacoes.module.css';

const HOJE = AGORA_FICTICIO.slice(0, 10);

const TITULO = 'Autorizações e bloqueios';
const BUSCA = 'Nome, placa ou unidade';

type TipoDeRegra = 'AUTORIZAR' | 'BLOQUEAR';

const TIPOS = [
  { valor: 'AUTORIZAR' as const, rotulo: 'Autorizar', icone: ShieldCheck },
  { valor: 'BLOQUEAR' as const, rotulo: 'Bloquear', icone: Ban, tom: 'negativo' as const },
];

const FILTROS: { valor: FiltroDeRegras; rotulo: string }[] = [
  { valor: 'TODOS', rotulo: 'Todos' },
  { valor: 'VALEM_HOJE', rotulo: 'Valem hoje' },
  { valor: 'PROXIMOS', rotulo: 'Próximos' },
  { valor: 'BLOQUEADOS', rotulo: 'Bloqueados' },
];

export function PaginaAutorizacoes() {
  useTituloDaAba(TITULO);
  const { usuario } = useSessao();
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscarRegrasDeAcesso, { comEsqueleto: true });

  if (dados && usuario) return <RegrasDeAcesso {...dados} usuario={usuario} aoAtualizar={atualizar} />;
  if (!falhou) return <RegrasCarregandoNaTela ehSindico={usuario?.perfil === 'SINDICO'} />;
  return (
    <Cartao titulo={TITULO}>
      <AvisoDaLista
        titulo="Não foi possível carregar as autorizações"
        texto="Tente de novo. Se continuar, interfone para o morador antes de liberar."
        acao={
          <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
            Tentar de novo
          </Botao>
        }
      />
    </Cartao>
  );
}

function nomearNovaRegra(ehSindico: boolean): string {
  return ehSindico ? 'Nova regra de acesso' : 'Nova autorização';
}

const naoMudar = () => undefined;

function RegrasCarregandoNaTela({ ehSindico }: { ehSindico: boolean }) {
  return (
    <Esqueleto className={styles.tela}>
      <section className={juntarClasses(styles.cartao, styles.painel)}>
        <div className={styles.nova}>
          <h2 className={styles.titulo}>{nomearNovaRegra(ehSindico)}</h2>
          {ehSindico ? <Alternador rotulo="O que registrar" opcoes={TIPOS} valor="AUTORIZAR" aoMudar={naoMudar} /> : null}
          <PainelAutorizar unidades={[]} bloqueios={[]} hoje={HOJE} aoEnviar={async () => undefined} />
        </div>
      </section>
      <section className={styles.cartao}>
        <header className={styles.topo}>
          <h2>{TITULO}</h2>
          <CampoBusca className={styles.busca} rotulo={BUSCA} valor="" aoMudar={naoMudar} />
          <div className={styles.fichas}>
            {FILTROS.map(({ valor, rotulo }) => (
              <Ficha
                key={valor}
                rotulo={
                  <>
                    {rotulo} <Osso largura="1.2ch" />
                  </>
                }
                marcada={valor === 'TODOS'}
                aoClicar={naoMudar}
              />
            ))}
          </div>
        </header>
        <div className={styles.rolagem}>
          <RegrasCarregando />
        </div>
      </section>
    </Esqueleto>
  );
}

interface RegrasDeAcessoProps extends RegrasDeAcessoResponseDTO {
  usuario: UsuarioResponseDTO;
  aoAtualizar: () => Promise<void>;
}

interface Confirmacao {
  titulo: string;
  texto: string;
}

interface RegraAberta {
  chave: string;
  editando: boolean;
}

function RegrasDeAcesso({ autorizacoes, bloqueios, unidades, usuario, aoAtualizar }: RegrasDeAcessoProps) {
  const navegar = useNavigate();
  const ehSindico = usuario.perfil === 'SINDICO';
  const empilhada = useConsultaMidia('(max-width: 1239px)');
  const tela = useRevelacao<HTMLDivElement>();
  const painel = useRef<HTMLElement>(null);
  const tituloDaEdicao = useRef<HTMLHeadingElement>(null);
  const avisoDeSucesso = useRef<HTMLDivElement>(null);

  const [tipo, setTipo] = useState<TipoDeRegra>('AUTORIZAR');
  const [filtro, setFiltro] = useState<FiltroDeRegras>('TODOS');
  const [busca, setBusca] = useState('');
  const [aberta, setAberta] = useState<RegraAberta | null>(null);
  const [registros, setRegistros] = useState(0);
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);

  const regras = ordenarRegras(bloqueios, autorizacoes, HOJE);
  const visiveis = filtrarRegras(regras, filtro, HOJE, busca);
  const regraAberta = regras.find((regra) => chaveDaRegra(regra) === aberta?.chave) ?? null;

  useEffect(() => {
    if (!confirmacao) return;
    avisoDeSucesso.current?.focus({ preventScroll: true });
    avisoDeSucesso.current?.scrollIntoView({ block: 'nearest' });
  }, [confirmacao]);

  useEffect(() => {
    if (!aberta) return;
    if (aberta.editando) tituloDaEdicao.current?.focus({ preventScroll: true });
    if (empilhada) painel.current?.scrollIntoView({ block: 'start' });
  }, [aberta, empilhada]);

  const abrir = (regra: RegraDeAcesso, editando = false) => {
    setConfirmacao(null);
    setAberta({ chave: chaveDaRegra(regra), editando });
  };
  const voltar = () => {
    const chave = aberta?.chave;
    setAberta(null);
    if (chave) requestAnimationFrame(() => document.getElementById(idDoMenu(chave))?.focus());
  };
  const concluir = async (nova: Confirmacao) => {
    await aoAtualizar();
    setAberta(null);
    setConfirmacao(nova);
  };
  const concluirNova = async (nova: Confirmacao) => {
    await concluir(nova);
    setRegistros((total) => total + 1);
    setFiltro('TODOS');
    setBusca('');
  };

  const acoesDe = (regra: RegraDeAcesso): AcaoDoMenu[] => {
    const { nome, placa } = regra.tipo === 'BLOQUEIO' ? regra.bloqueio : regra.autorizacao;
    const verNaConsulta = {
      rotulo: 'Ver na Consulta',
      icone: Search,
      aoEscolher: () => navegar(caminhoDaConsulta(nome ?? placa ?? '')),
    };
    if (regra.tipo === 'BLOQUEIO') {
      return [
        {
          rotulo: ehSindico ? 'Desbloquear' : 'Ver o bloqueio',
          icone: ehSindico ? LockOpen : Ban,
          aoEscolher: () => abrir(regra),
        },
        verNaConsulta,
      ];
    }
    return [
      { rotulo: 'Editar', icone: Pencil, aoEscolher: () => abrir(regra, true) },
      verNaConsulta,
      { rotulo: 'Cancelar autorização', icone: X, perigo: true, aoEscolher: () => abrir(regra) },
    ];
  };

  const mostrarRegraAberta = (regra: RegraDeAcesso) => {
    if (regra.tipo === 'BLOQUEIO') {
      const { bloqueio } = regra;
      return (
        <VerBloqueio
          key={bloqueio.id}
          bloqueio={bloqueio}
          hoje={HOJE}
          podeDesbloquear={ehSindico}
          aoVoltar={voltar}
          aoDesbloquear={async (motivo) => {
            await desbloquear({ idBloqueio: bloqueio.id, motivo }, usuario);
            await concluir({
              titulo: 'Desbloqueio registrado',
              texto: `A portaria volta a aceitar ${bloqueio.nome ?? `a placa ${bloqueio.placa}`}, com a confirmação do morador.`,
            });
          }}
        />
      );
    }
    const { autorizacao } = regra;
    if (!aberta?.editando) {
      return (
        <CancelarAutorizacao
          key={autorizacao.id}
          autorizacao={autorizacao}
          hoje={HOJE}
          aoVoltar={voltar}
          aoCancelar={async () => {
            await cancelarAutorizacao(autorizacao.id, usuario);
            await concluir({
              titulo: 'Autorização cancelada',
              texto: `A entrada de ${autorizacao.nome} volta a depender do interfone.`,
            });
          }}
        />
      );
    }
    return (
      <>
        <h2 ref={tituloDaEdicao} className={styles.titulo} tabIndex={-1}>
          Editar autorização
        </h2>
        <PainelAutorizar
          key={autorizacao.id}
          unidades={unidades}
          bloqueios={bloqueios}
          hoje={HOJE}
          autorizacao={autorizacao}
          aoManter={voltar}
          aoEnviar={async (dados) => {
            const editada = await editarAutorizacao(autorizacao.id, dados, usuario);
            await concluir({ titulo: 'Autorização alterada', texto: resumirAutorizacao(editada, HOJE) });
          }}
        />
      </>
    );
  };

  const nova = nomearNovaRegra(ehSindico);

  return (
    <div ref={tela} className={styles.tela}>
      <h1 className="visually-hidden">{TITULO}</h1>
      <section
        ref={painel}
        className={juntarClasses(styles.cartao, styles.painel)}
        aria-label={regraAberta ? 'Regra escolhida' : nova}
      >
        {regraAberta ? (
          <>
            <button type="button" className={styles.voltar} onClick={voltar}>
              <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
              {aberta?.editando ? 'Voltar sem salvar' : nova}
            </button>
            {mostrarRegraAberta(regraAberta)}
          </>
        ) : null}
        <div className={styles.nova} hidden={regraAberta !== null}>
          <h2 className={styles.titulo}>{nova}</h2>
          {ehSindico ? (
            <Alternador
              rotulo="O que registrar"
              opcoes={TIPOS}
              valor={tipo}
              aoMudar={(novo) => {
                setTipo(novo);
                setConfirmacao(null);
              }}
            />
          ) : null}
          {confirmacao ? (
            <Aviso
              ref={avisoDeSucesso}
              tom="positivo"
              compacto
              icone={CircleCheck}
              titulo={confirmacao.titulo}
              role="status"
            >
              {confirmacao.texto}
            </Aviso>
          ) : null}
          <div className={styles.nova} hidden={tipo !== 'AUTORIZAR'}>
            <PainelAutorizar
              key={registros}
              unidades={unidades}
              bloqueios={bloqueios}
              hoje={HOJE}
              aoEnviar={async (dados) => {
                const autorizacao = await autorizar(dados, usuario);
                await concluirNova({ titulo: 'Visitante autorizado', texto: resumirAutorizacao(autorizacao, HOJE) });
              }}
            />
          </div>
          {ehSindico ? (
            <div className={styles.nova} hidden={tipo !== 'BLOQUEAR'}>
              <PainelBloquear
                key={registros}
                autorizacoes={autorizacoes}
                bloqueios={bloqueios}
                hoje={HOJE}
                aoEnviar={async (dados, retiradas) => {
                  const { nome, placa } = await bloquear(dados, usuario);
                  const alvo = nome && placa ? `${nome} e a placa ${placa} não entram` : `${nome ?? `A placa ${placa}`} não entra`;
                  const autorizacao = retiradas > 0 ? (retiradas === 1 ? ' A autorização foi cancelada.' : ' As autorizações foram canceladas.') : '';
                  await concluirNova({
                    titulo: 'Bloqueio registrado',
                    texto: `${alvo} em nenhuma unidade.${autorizacao}`,
                  });
                }}
              />
            </div>
          ) : null}
        </div>
      </section>

      <section className={styles.cartao} aria-labelledby="titulo-da-lista">
        <header className={styles.topo}>
          <h2 id="titulo-da-lista">{TITULO}</h2>
          <CampoBusca className={styles.busca} rotulo={BUSCA} valor={busca} aoMudar={setBusca} />
          <div className={styles.fichas} role="group" aria-label="Mostrar">
            {FILTROS.map(({ valor, rotulo }) => (
              <Ficha
                key={valor}
                rotulo={`${rotulo} ${filtrarRegras(regras, valor, HOJE).length}`}
                marcada={filtro === valor}
                aoClicar={() => setFiltro(valor)}
              />
            ))}
          </div>
        </header>
        <div className={styles.rolagem}>
          {visiveis.length > 0 ? (
            <ListaDeRegras
              regras={visiveis}
              hoje={HOJE}
              chaveAberta={regraAberta ? chaveDaRegra(regraAberta) : null}
              acoesDe={acoesDe}
            />
          ) : busca.trim() ? (
            <AvisoDaLista
              titulo={`Nada com “${busca.trim()}”`}
              texto={filtro === 'TODOS' ? 'Confira o nome, a placa ou a unidade.' : 'Confira a busca ou procure em Todos.'}
            />
          ) : (
            <AvisoDaLista titulo="Nada aqui por enquanto" texto="O que for registrado ao lado aparece nesta lista." />
          )}
        </div>
      </section>
    </div>
  );
}
