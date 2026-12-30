import { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Pencil, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { Osso } from '@/components/ui/Esqueleto';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { descreverVagas, descreverVeiculo } from '@/regras/moradia';
import { caminhos } from '@/routes/caminhos';
import type { EstadoDasUnidades } from '@/routes/caminhos';
import {
  editarUnidade,
  excluirUnidade,
  guardarMorador,
  guardarVeiculo,
  removerMorador,
  removerVeiculo,
} from '@/services/unidadesService';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { PaginaDaUnidadeResponseDTO } from '@/types/dto/unidades';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { FormularioDaUnidade } from './FormularioDaUnidade';
import { FormularioDeMorador } from './FormularioDeMorador';
import { FormularioDeVeiculo } from './FormularioDeVeiculo';
import {
  ID_DE_ADICIONAR_MORADOR,
  ID_DE_ADICIONAR_VEICULO,
  ID_DE_EDITAR_UNIDADE,
  ListaDaMoradia,
  MoradoresCarregando,
  idDoMenuDoMorador,
  idDoMenuDoVeiculo,
} from './ListaDaMoradia';
import type { AcaoNaMoradia } from './ListaDaMoradia';
import { PerguntaDeRemocao } from './PerguntaDeRemocao';
import { RemoverMorador } from './RemoverMorador';
import styles from './PaginaDaUnidade.module.css';

interface Confirmacao {
  titulo: string;
  texto: string;
  destaque: string | null;
  falha?: boolean;
}

function idDeQuemAbriu(acao: AcaoNaMoradia): string {
  if (acao.tipo === 'UNIDADE') return ID_DE_EDITAR_UNIDADE;
  if ('morador' in acao) return acao.morador ? idDoMenuDoMorador(acao.morador.nome) : ID_DE_ADICIONAR_MORADOR;
  return acao.veiculo ? idDoMenuDoVeiculo(acao.veiculo.placa) : ID_DE_ADICIONAR_VEICULO;
}

interface CartaoDaMoradiaProps {
  pagina: PaginaDaUnidadeResponseDTO;
  usuario: UsuarioResponseDTO;
  aoAtualizar: () => Promise<void>;
}

export function CartaoDaMoradia({ pagina, usuario, aoAtualizar }: CartaoDaMoradiaProps) {
  const { unidade, unidades, bloqueios, podeExcluir } = pagina;
  const { moradores, ramal } = unidade;
  const chave = chaveDaUnidade(unidade.unidade);
  const nome = formatarUnidade(unidade.unidade);
  const podeEditar = usuario.perfil === 'SINDICO';
  const navegar = useNavigate();
  const empilhada = useConsultaMidia('(max-width: 1239px)');
  const cartao = useRef<HTMLElement>(null);
  const rolagem = useRef<HTMLDivElement>(null);
  const aviso = useRef<HTMLDivElement>(null);
  const [aberta, setAberta] = useState<AcaoNaMoradia | null>(null);
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);

  const removendo = aberta?.tipo === 'REMOVER_MORADOR' || aberta?.tipo === 'REMOVER_VEICULO';
  const comFormulario = aberta !== null && !removendo;

  useEffect(() => {
    if (!confirmacao) return;
    aviso.current?.focus({ preventScroll: true });
    rolagem.current?.scrollTo({ top: 0 });
    aviso.current?.scrollIntoView({ block: 'nearest' });
  }, [confirmacao]);

  useEffect(() => {
    if (!comFormulario) return;
    rolagem.current?.scrollTo({ top: 0 });
    if (empilhada) cartao.current?.scrollIntoView({ block: 'start' });
  }, [comFormulario, empilhada]);

  const abrir = (acao: AcaoNaMoradia) => {
    setConfirmacao(null);
    setAberta(acao);
  };
  const fechar = () => {
    const id = aberta && idDeQuemAbriu(aberta);
    setAberta(null);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.focus());
  };
  const concluir = async (nova: Confirmacao) => {
    await aoAtualizar();
    setAberta(null);
    setConfirmacao(nova);
  };

  const tornarTitular = async (morador: MoradorResponseDTO) => {
    const anterior = moradores.find(({ titular }) => titular)?.nome;
    try {
      await guardarMorador(chave, { ...morador, nomeAtual: morador.nome, titular: true }, usuario);
      await concluir({
        titulo: `${morador.nome} agora é titular`,
        texto: anterior ? `${anterior} continua na unidade, sem ser titular.` : 'A unidade tem titular de novo.',
        destaque: morador.nome,
      });
    } catch {
      setConfirmacao({
        titulo: 'Não foi possível trocar o titular',
        texto: 'Nada mudou. Tente de novo em alguns instantes.',
        destaque: null,
        falha: true,
      });
    }
  };

  const mostrarFormulario = () => {
    if (aberta?.tipo === 'MORADOR') {
      const { morador } = aberta;
      return (
        <FormularioDeMorador
          moradores={moradores}
          morador={morador}
          aoFechar={fechar}
          aoSalvar={async (dados) => {
            await guardarMorador(chave, dados, usuario);
            await concluir({
              titulo: morador ? `Cadastro de ${dados.nome} salvo` : `${dados.nome} agora mora aqui`,
              texto: 'Já aparece na Consulta.',
              destaque: dados.nome,
            });
          }}
        />
      );
    }
    if (aberta?.tipo === 'VEICULO') {
      const { veiculo } = aberta;
      return (
        <FormularioDeVeiculo
          unidade={unidade.unidade}
          unidades={unidades}
          bloqueios={bloqueios}
          veiculo={veiculo}
          aoFechar={fechar}
          aoSalvar={async (dados) => {
            await guardarVeiculo(chave, dados, usuario);
            await concluir({
              titulo: `${descreverVeiculo(dados)} ${veiculo ? 'salvo' : 'adicionado'}`,
              texto: `A placa ${dados.placa} agora é da ${nome}.`,
              destaque: dados.placa,
            });
          }}
        />
      );
    }
    return (
      <FormularioDaUnidade
        unidade={unidade}
        unidades={unidades}
        podeExcluir={podeExcluir}
        aoFechar={fechar}
        aoSalvar={async (dados) => {
          await editarUnidade(chave, dados, usuario);
          await concluir({
            titulo: 'Unidade salva',
            texto: `Ramal ${dados.ramal}. ${descreverVagas(dados.vagas) || 'Sem vaga cadastrada'}.`,
            destaque: null,
          });
        }}
        aoExcluir={async () => {
          await excluirUnidade(chave, usuario);
          const estado: EstadoDasUnidades = { excluida: nome };
          navegar(caminhos.unidades, { replace: true, state: estado });
        }}
      />
    );
  };

  const mostrarPergunta = () => {
    if (aberta?.tipo === 'REMOVER_MORADOR') {
      return (
        <RemoverMorador
          morador={aberta.morador}
          moradores={moradores}
          aoManter={fechar}
          aoRemover={async (dados) => {
            await removerMorador(chave, dados, usuario);
            await concluir({
              titulo: `${dados.nome} não mora mais aqui`,
              texto: dados.novoTitular ? `${dados.novoTitular} agora é titular.` : 'O movimento continua guardado.',
              destaque: dados.novoTitular,
            });
          }}
        />
      );
    }
    if (aberta?.tipo !== 'REMOVER_VEICULO') return null;
    const { veiculo } = aberta;
    return (
      <PerguntaDeRemocao
        pergunta={`Remover ${descreverVeiculo(veiculo)} da unidade?`}
        manter="Manter"
        confirmar="Remover"
        aoManter={fechar}
        aoConfirmar={async () => {
          await removerVeiculo(chave, veiculo.placa, usuario);
          await concluir({
            titulo: `${descreverVeiculo(veiculo)} removido`,
            texto: `A placa ${veiculo.placa} não é mais da ${nome}.`,
            destaque: null,
          });
        }}
      >
        <p>A placa {veiculo.placa} deixa de ser reconhecida como de morador.</p>
      </PerguntaDeRemocao>
    );
  };

  return (
    <section ref={cartao} className={styles.cartao} aria-label={`Cadastro da ${nome}`}>
      <header className={styles.identidade}>
        <h1>{nome}</h1>
        <p>
          <span>
            <Phone size={20} strokeWidth={2} aria-hidden="true" />
            Ramal
          </span>
          <strong>{ramal}</strong>
        </p>
      </header>
      <div ref={rolagem} className={juntarClasses(styles.rolagem, comFormulario && styles.comFormulario)}>
        {comFormulario ? (
          mostrarFormulario()
        ) : (
          <>
            {confirmacao ? (
              <div className={styles.confirmacao}>
                <Aviso
                  ref={aviso}
                  tom={confirmacao.falha ? 'negativo' : 'positivo'}
                  compacto
                  icone={confirmacao.falha ? CircleAlert : CircleCheck}
                  titulo={confirmacao.titulo}
                  role={confirmacao.falha ? 'alert' : 'status'}
                >
                  {confirmacao.texto}
                </Aviso>
              </div>
            ) : null}
            <ListaDaMoradia
              unidade={unidade}
              podeEditar={podeEditar}
              destaque={confirmacao?.destaque ?? null}
              aberta={aberta}
              pergunta={mostrarPergunta()}
              aoAbrir={abrir}
              aoTornarTitular={tornarTitular}
            />
          </>
        )}
      </div>
      {podeEditar && !comFormulario ? (
        <div className={styles.rodape}>
          <Botao
            id={ID_DE_EDITAR_UNIDADE}
            variante="secondary"
            larguraTotal
            icone={Pencil}
            onClick={() => abrir({ tipo: 'UNIDADE' })}
          >
            Editar unidade
          </Botao>
        </div>
      ) : null}
    </section>
  );
}

export function MoradiaCarregando({ podeEditar }: { podeEditar: boolean }) {
  return (
    <section className={styles.cartao}>
      <header className={styles.identidade}>
        <h1>
          <Osso largura="6ch" />
        </h1>
        <p>
          <span>
            <Phone size={20} strokeWidth={2} />
            Ramal
          </span>
          <strong>
            <Osso largura="4ch" />
          </strong>
        </p>
      </header>
      <div className={styles.rolagem}>
        <MoradoresCarregando podeEditar={podeEditar} />
      </div>
      {podeEditar ? (
        <div className={styles.rodape}>
          <Osso largura="100%" altura="var(--control-height)" />
        </div>
      ) : null}
    </section>
  );
}
