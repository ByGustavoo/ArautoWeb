import { useCallback, useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { FichaCarregando } from '@/components/usuarios/FichaCarregando';
import { FichaDoUsuario } from '@/components/usuarios/FichaDoUsuario';
import { ListaDeUsuarios, UsuariosCarregando } from '@/components/usuarios/ListaDeUsuarios';
import { NovoUsuario } from '@/components/usuarios/NovoUsuario';
import { UsuarioDesativado } from '@/components/usuarios/UsuarioDesativado';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { useSessao, useUsuario } from '@/providers/ProvedorSessao';
import { contarUsuarios } from '@/regras/usuarios';
import {
  buscarUsuarios,
  criarUsuario,
  desativarUsuario,
  editarUsuario,
  reativarUsuario,
} from '@/services/usuariosService';
import type {
  GuardarUsuarioRequestDTO,
  UsuarioDoSistemaResponseDTO,
  UsuariosDoSistemaResponseDTO,
} from '@/types/dto/usuario';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaUsuarios.module.css';

export function PaginaUsuarios() {
  useTituloDaAba('Usuários');
  const autor = useUsuario();
  const buscar = useCallback(() => buscarUsuarios(autor), [autor.id]);
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscar, { comEsqueleto: true });
  const [criando, setCriando] = useState(false);

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>Usuários</h1>
          <p aria-live="polite">{dados ? contarUsuarios(dados.usuarios) : falhou ? '' : <Osso largura={186} />}</p>
        </div>
        <Botao icone={UserPlus} disabled={!dados} onClick={() => setCriando(true)}>
          Novo usuário
        </Botao>
      </header>
      {dados ? (
        <Usuarios {...dados} criando={criando} aoMudarCriando={setCriando} aoAtualizar={atualizar} />
      ) : falhou ? (
        <section className={juntarClasses(styles.cartao, styles.semDados)}>
          <AvisoDaLista
            titulo="Não foi possível carregar os usuários"
            texto="Confira a conexão e tente de novo."
            acao={
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            }
          />
        </section>
      ) : (
        <Esqueleto className={styles.colunas}>
          <section className={styles.cartao}>
            <UsuariosCarregando />
          </section>
          <section className={juntarClasses(styles.cartao, styles.ficha)}>
            <FichaCarregando />
          </section>
        </Esqueleto>
      )}
    </div>
  );
}

interface UsuariosProps extends UsuariosDoSistemaResponseDTO {
  criando: boolean;
  aoMudarCriando: (criando: boolean) => void;
  aoAtualizar: () => Promise<void>;
}

function Usuarios({ usuarios, turnoAtual, criando, aoMudarCriando, aoAtualizar }: UsuariosProps) {
  const autor = useUsuario();
  const { trocarUsuario } = useSessao();
  const { atualizar: atualizarResumo } = useEstadoDoResumo();
  const empilhada = useConsultaMidia('(max-width: 1239px)');
  const colunas = useRevelacao<HTMLDivElement>();
  const ficha = useRef<HTMLElement>(null);
  const [idEscolhido, setIdEscolhido] = useState(usuarios[0]?.id ?? null);
  const [idLiberadoAgora, setIdLiberadoAgora] = useState<string | null>(null);
  const [idDesativadoAgora, setIdDesativadoAgora] = useState<string | null>(null);

  const escolhido = usuarios.find(({ id }) => id === idEscolhido) ?? usuarios[0] ?? null;

  const escolher = (id: string) => {
    aoMudarCriando(false);
    setIdLiberadoAgora(null);
    setIdDesativadoAgora(null);
    setIdEscolhido(id);
    if (empilhada) requestAnimationFrame(() => ficha.current?.scrollIntoView({ block: 'start' }));
  };

  const atualizarTudo = () => Promise.all([aoAtualizar(), atualizarResumo()]);

  const mostrarLiberado = async (idUsuario: string) => {
    await atualizarTudo();
    setIdLiberadoAgora(idUsuario);
    setIdDesativadoAgora(null);
    setIdEscolhido(idUsuario);
    aoMudarCriando(false);
  };

  const salvar = async (usuario: UsuarioDoSistemaResponseDTO, dados: GuardarUsuarioRequestDTO) => {
    const salvo = await editarUsuario(usuario.id, dados, autor);
    if (salvo.id === autor.id) {
      const { id, nome, perfil, cargo, turno } = salvo;
      trocarUsuario({ id, nome, perfil, cargo, turno });
    }
    await atualizarTudo();
    return salvo;
  };

  const desativar = async ({ id }: UsuarioDoSistemaResponseDTO) => {
    await desativarUsuario(id, autor);
    setIdLiberadoAgora(null);
    setIdDesativadoAgora(id);
    await atualizarTudo();
  };

  const mostrarFicha = () => {
    if (criando) {
      return (
        <NovoUsuario
          usuarios={usuarios}
          aoCriar={async (dados) => mostrarLiberado((await criarUsuario(dados, autor)).id)}
          aoCancelar={() => aoMudarCriando(false)}
        />
      );
    }
    if (!escolhido) return null;
    if (!escolhido.ativo) {
      return (
        <UsuarioDesativado
          key={escolhido.id}
          usuario={escolhido}
          focarAoAbrir={idDesativadoAgora === escolhido.id}
          aoReativar={async () => {
            await reativarUsuario(escolhido.id, autor);
            await mostrarLiberado(escolhido.id);
          }}
        />
      );
    }
    return (
      <FichaDoUsuario
        key={escolhido.id}
        usuario={escolhido}
        usuarios={usuarios}
        turnoAtual={turnoAtual}
        ehVoce={escolhido.id === autor.id}
        liberadoAgora={idLiberadoAgora === escolhido.id}
        aoSalvar={(dados) => salvar(escolhido, dados)}
        aoDesativar={() => desativar(escolhido)}
      />
    );
  };

  return (
    <div ref={colunas} className={styles.colunas}>
      <section className={styles.cartao} aria-label="Lista de usuários">
        <ListaDeUsuarios
          usuarios={usuarios}
          idEscolhido={criando ? null : (escolhido?.id ?? null)}
          aoEscolher={escolher}
        />
      </section>
      <section
        ref={ficha}
        className={juntarClasses(styles.cartao, styles.ficha)}
        aria-label={criando ? 'Novo usuário' : 'Ficha do usuário'}
        data-revela-dentro
      >
        {mostrarFicha()}
      </section>
    </div>
  );
}
