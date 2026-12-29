import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, Info, KeyRound, UserX } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import { useFormularioDeUsuario } from '@/hooks/useFormularioDeUsuario';
import { primeiroNome } from '@/regras/passagemDeTurno';
import { descreverSaidaDoTurno, lerUsuario, mudouUsuario, prepararUsuario } from '@/regras/usuarios';
import type { FormularioDeUsuario } from '@/regras/usuarios';
import type { TurnoResponseDTO } from '@/types/dto/portaria';
import type {
  GuardarUsuarioRequestDTO,
  PedidoDeSenhaResponseDTO,
  UsuarioDoSistemaResponseDTO,
} from '@/types/dto/usuario';
import { juntarClasses } from '@/utils/juntarClasses';
import { CamposDoUsuario } from './CamposDoUsuario';
import { PedidoDaSenha } from './PedidoDaSenha';
import { SenhaCriada } from './SenhaCriada';
import { TopoDaFicha } from './TopoDaFicha';
import styles from './Usuarios.module.css';

type Pergunta = 'SENHA' | 'DESATIVAR';

interface FichaDoUsuarioProps {
  usuario: UsuarioDoSistemaResponseDTO;
  usuarios: UsuarioDoSistemaResponseDTO[];
  turnoAtual: TurnoResponseDTO;
  ehVoce: boolean;
  pedidoDeSenha: PedidoDeSenhaResponseDTO | null;
  senhaCriada: string | null;
  aoSalvar: (dados: GuardarUsuarioRequestDTO) => Promise<UsuarioDoSistemaResponseDTO>;
  aoGerarSenha: () => Promise<void>;
  aoDispensarPedido: () => Promise<void>;
  aoDesativar: () => Promise<void>;
}

export function FichaDoUsuario({
  usuario,
  usuarios,
  turnoAtual,
  ehVoce,
  pedidoDeSenha,
  senhaCriada,
  aoSalvar,
  aoGerarSenha,
  aoDispensarPedido,
  aoDesativar,
}: FichaDoUsuarioProps) {
  const controle = useFormularioDeUsuario(lerUsuario(usuario), usuarios, usuario.id);
  const salvamento = useEnvio();
  const acao = useEnvio();
  const dispensa = useEnvio();
  const [pergunta, setPergunta] = useState<Pergunta | null>(null);
  const [recado, setRecado] = useState('');
  const caixa = useRef<HTMLDivElement>(null);
  const botaoDaSenha = useRef<HTMLButtonElement>(null);
  const botaoDeDesativar = useRef<HTMLButtonElement>(null);

  const { formulario } = controle;
  const nome = primeiroNome(usuario.nome);
  const ocupado = salvamento.enviando || acao.enviando || dispensa.enviando;
  const saidaAoSalvar =
    usuario.perfil === 'PORTEIRO' && formulario.perfil === 'SINDICO'
      ? descreverSaidaDoTurno(usuario, turnoAtual, 'salvar')
      : null;
  const saidaAoDesativar = descreverSaidaDoTurno(usuario, turnoAtual, 'desativar');

  useEffect(() => {
    if (!pergunta) return;
    caixa.current?.focus({ preventScroll: true });
    caixa.current?.scrollIntoView({ block: 'nearest' });
  }, [pergunta]);

  const mudar = (mudanca: Partial<FormularioDeUsuario>) => {
    setRecado('');
    controle.mudar(mudanca);
  };

  const salvar = () => {
    if (ocupado || !controle.conferir()) return;
    if (!mudouUsuario(formulario, usuario)) {
      setRecado('Nada mudou nesta ficha.');
      return;
    }
    salvamento.enviar(async () => {
      controle.redefinir(lerUsuario(await aoSalvar(prepararUsuario(formulario))));
      setRecado('Mudanças salvas.');
    });
  };

  const cancelar = () => {
    if (ocupado) return;
    const botao = pergunta === 'SENHA' ? botaoDaSenha : botaoDeDesativar;
    setPergunta(null);
    requestAnimationFrame(() => botao.current?.focus());
  };
  const aoTeclar = (evento: KeyboardEvent) => {
    if (evento.key === 'Escape') cancelar();
  };

  const dispensar = () =>
    dispensa.enviar(async () => {
      await aoDispensarPedido();
      setRecado('Pedido de senha dispensado.');
      requestAnimationFrame(() => botaoDaSenha.current?.focus({ preventScroll: true }));
    });

  const blocoDaSenha = () => {
    if (senhaCriada || pedidoDeSenha || pergunta === 'DESATIVAR') return null;
    if (pergunta === 'SENHA') {
      return (
        <div
          ref={caixa}
          className={juntarClasses(styles.caixa, styles.perguntando)}
          role="group"
          aria-label={`Gerar uma nova senha para ${nome}?`}
          tabIndex={-1}
          onKeyDown={aoTeclar}
        >
          <div>
            <strong>Gerar uma nova senha para {nome}?</strong>
            <p>A atual deixa de valer na hora. {nome} troca no próximo acesso.</p>
          </div>
          <div className={styles.botoes}>
            <Botao variante="ghost" onClick={cancelar}>
              Cancelar
            </Botao>
            <Botao
              icone={KeyRound}
              carregando={acao.enviando}
              onClick={() =>
                acao.enviar(async () => {
                  await aoGerarSenha();
                  setPergunta(null);
                })
              }
            >
              Gerar
            </Botao>
          </div>
        </div>
      );
    }
    return (
      <div className={styles.caixa}>
        <div>
          <strong>Senha</strong>
          <p>Crie uma provisória. {nome} troca no próximo acesso.</p>
        </div>
        <Botao
          ref={botaoDaSenha}
          variante="secondary"
          icone={KeyRound}
          disabled={ocupado}
          onClick={() => setPergunta('SENHA')}
        >
          Gerar nova senha
        </Botao>
      </div>
    );
  };

  return (
    <form
      className={styles.ficha}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault();
        if (!pergunta) salvar();
      }}
    >
      <TopoDaFicha usuario={usuario} />
      {pedidoDeSenha && !senhaCriada ? (
        <PedidoDaSenha
          pedido={pedidoDeSenha}
          travado={salvamento.enviando || pergunta !== null}
          gerando={acao.enviando}
          dispensando={dispensa.enviando}
          aoGerar={() => acao.enviar(aoGerarSenha)}
          aoDispensar={dispensar}
        />
      ) : null}
      {senhaCriada ? <SenhaCriada usuario={usuario} senha={senhaCriada} /> : null}
      <CamposDoUsuario controle={{ ...controle, mudar }} perfilTravado={ehVoce} />
      {saidaAoSalvar ? <Aviso tom="alerta" compacto icone={Info} titulo={saidaAoSalvar} role="status" /> : null}
      {blocoDaSenha()}
      <AvisoDeFalha falha={salvamento.falhou || acao.falhou || dispensa.falhou ? { tipo: 'CONEXAO' } : null} />
      {pergunta === 'DESATIVAR' ? (
        <div
          ref={caixa}
          className={juntarClasses(styles.faixa, styles.negativa)}
          role="group"
          aria-label={`Desativar ${usuario.nome}?`}
          tabIndex={-1}
          onKeyDown={aoTeclar}
        >
          <UserX size={22} strokeWidth={2} aria-hidden="true" />
          <div className={styles.textoDaFaixa}>
            <strong>Desativar {usuario.nome}?</strong>
            <p>O acesso termina na hora. O que {nome} fez continua no Registro de ações.</p>
            {saidaAoDesativar ? <p className={styles.destaque}>{saidaAoDesativar}</p> : null}
          </div>
          <div className={styles.botoes}>
            <Botao variante="ghost" className={styles.cancelar} onClick={cancelar}>
              Cancelar
            </Botao>
            <Botao variante="danger" carregando={acao.enviando} onClick={() => acao.enviar(aoDesativar)}>
              Desativar
            </Botao>
          </div>
        </div>
      ) : (
        <div className={styles.rodape}>
          <Botao type="submit" tamanho="lg" icone={Check} disabled={pergunta !== null} carregando={salvamento.enviando}>
            Salvar mudanças
          </Botao>
          <p className={styles.recado} role="status">
            {recado}
          </p>
          {ehVoce ? (
            <p className={styles.explicacao}>Só outro síndico pode mudar o seu perfil ou desativar o seu acesso.</p>
          ) : (
            <Botao
              ref={botaoDeDesativar}
              variante="ghost"
              tamanho="lg"
              icone={UserX}
              disabled={ocupado}
              onClick={() => setPergunta('DESATIVAR')}
            >
              Desativar usuário
            </Botao>
          )}
        </div>
      )}
    </form>
  );
}
