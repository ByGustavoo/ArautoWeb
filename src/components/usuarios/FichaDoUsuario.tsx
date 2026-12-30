import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, CircleCheck, Info, UserX } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import { useFormularioDeUsuario } from '@/hooks/useFormularioDeUsuario';
import { primeiroNome } from '@/regras/passagemDeTurno';
import { descreverSaidaDaPortaria, lerUsuario, mudouUsuario, prepararUsuario } from '@/regras/usuarios';
import type { FormularioDeUsuario } from '@/regras/usuarios';
import type { TurnoResponseDTO } from '@/types/dto/portaria';
import type { GuardarUsuarioRequestDTO, UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import { juntarClasses } from '@/utils/juntarClasses';
import { CamposDoUsuario } from './CamposDoUsuario';
import { TopoDaFicha } from './TopoDaFicha';
import styles from './Usuarios.module.css';

interface FichaDoUsuarioProps {
  usuario: UsuarioDoSistemaResponseDTO;
  usuarios: UsuarioDoSistemaResponseDTO[];
  turnoAtual: TurnoResponseDTO | null;
  ehVoce: boolean;
  liberadoAgora: boolean;
  aoSalvar: (dados: GuardarUsuarioRequestDTO) => Promise<UsuarioDoSistemaResponseDTO>;
  aoDesativar: () => Promise<void>;
}

export function FichaDoUsuario({
  usuario,
  usuarios,
  turnoAtual,
  ehVoce,
  liberadoAgora,
  aoSalvar,
  aoDesativar,
}: FichaDoUsuarioProps) {
  const controle = useFormularioDeUsuario(lerUsuario(usuario), usuarios, usuario.id);
  const salvamento = useEnvio();
  const acao = useEnvio();
  const [perguntando, setPerguntando] = useState(false);
  const [recado, setRecado] = useState('');
  const caixa = useRef<HTMLDivElement>(null);
  const botaoDeDesativar = useRef<HTMLButtonElement>(null);

  const { formulario } = controle;
  const nome = primeiroNome(usuario.nome);
  const ocupado = salvamento.enviando || acao.enviando;
  const saidaAoSalvar =
    usuario.perfil === 'PORTEIRO' && formulario.perfil === 'SINDICO'
      ? descreverSaidaDaPortaria(usuario, turnoAtual)
      : null;
  const saidaAoDesativar = descreverSaidaDaPortaria(usuario, turnoAtual);

  useEffect(() => {
    if (!perguntando) return;
    caixa.current?.focus({ preventScroll: true });
    caixa.current?.scrollIntoView({ block: 'nearest' });
  }, [perguntando]);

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
    setPerguntando(false);
    requestAnimationFrame(() => botaoDeDesativar.current?.focus());
  };
  const aoTeclar = (evento: KeyboardEvent) => {
    if (evento.key === 'Escape') cancelar();
  };

  return (
    <form
      className={styles.ficha}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault();
        if (!perguntando) salvar();
      }}
    >
      <TopoDaFicha usuario={usuario} />
      {liberadoAgora ? (
        <Aviso tom="positivo" compacto icone={CircleCheck} titulo={`${nome} já pode entrar`} role="status">
          <p>É só tocar no nome na tela de entrada.</p>
        </Aviso>
      ) : null}
      <CamposDoUsuario controle={{ ...controle, mudar }} perfilTravado={ehVoce} />
      {saidaAoSalvar ? <Aviso tom="alerta" compacto icone={Info} titulo={saidaAoSalvar} role="status" /> : null}
      <AvisoDeFalha falha={salvamento.falhou || acao.falhou ? { tipo: 'CONEXAO' } : null} />
      {perguntando ? (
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
            <p>O acesso termina na hora. O que {nome} fez continua em Quem fez o quê.</p>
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
          <Botao type="submit" tamanho="lg" icone={Check} disabled={perguntando} carregando={salvamento.enviando}>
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
              onClick={() => setPerguntando(true)}
            >
              Desativar usuário
            </Botao>
          )}
        </div>
      )}
    </form>
  );
}
