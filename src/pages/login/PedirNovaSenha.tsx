import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, CircleX, Send, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { MarcaAplicacao } from '@/components/comum/MarcaAplicacao';
import { TextoEmPalavras } from '@/components/comum/TextoEmPalavras';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { useEnvio } from '@/hooks/useEnvio';
import { TAMANHO_MAXIMO_DO_USUARIO } from '@/regras/usuarios';
import { normalizarPedidoDeSenha, validarPedidoDeSenha } from '@/regras/validacaoLogin';
import { caminhos } from '@/routes/caminhos';
import { pedirNovaSenha } from '@/services/pedidosDeSenhaService';
import styles from './PaginaLogin.module.css';

const PROXIMOS_PASSOS = [
  { titulo: 'O síndico gera a senha', texto: 'Ele vê o pedido no sino e na tela de usuários.' },
  { titulo: 'Você recebe a senha dele', texto: 'Pessoalmente ou por telefone. Ela não aparece aqui.' },
  { titulo: 'Você entra e cria a sua', texto: 'A provisória só vale para o primeiro acesso.' },
];

interface PedirNovaSenhaProps {
  usuarioDigitado: string;
  aoEnviar: (usuario: string) => void;
}

export function PedirNovaSenha({ usuarioDigitado, aoEnviar }: PedirNovaSenhaProps) {
  const { enviando, falhou, enviar } = useEnvio();
  const [usuario, setUsuario] = useState(usuarioDigitado);
  const [erro, setErro] = useState<string>();
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);

  const alterar = (valor: string) => {
    setUsuario(valor);
    if (erro) setErro(validarPedidoDeSenha({ usuario: valor }));
  };

  const confirmar = (evento: FormEvent) => {
    evento.preventDefault();
    const encontrado = validarPedidoDeSenha({ usuario });
    setErro(encontrado);
    if (encontrado) {
      campo.current?.focus();
      return;
    }
    const pedido = normalizarPedidoDeSenha({ usuario });
    enviar(async () => {
      await pedirNovaSenha(pedido);
      aoEnviar(pedido.usuario);
      setEnviadoPara(pedido.usuario);
    });
  };

  if (enviadoPara) return <PedidoEnviado usuario={enviadoPara} />;

  return (
    <form className={styles.formulario} onSubmit={confirmar} noValidate>
      <MarcaAplicacao />
      <header className={styles.abertura}>
        <h1 className={styles.titulo}>
          <TextoEmPalavras texto="Pedir nova senha" />
        </h1>
        <p className={styles.condominio}>
          <TextoEmPalavras texto="O síndico gera uma provisória e passa para você" />
        </p>
      </header>
      {falhou ? (
        <Aviso tom="negativo" compacto icone={CircleX} titulo="Não foi possível enviar" role="alert">
          O síndico não recebeu o pedido. Tente de novo.
        </Aviso>
      ) : null}
      <CampoTexto
        ref={campo}
        icone={UserRound}
        rotulo="Usuário"
        name="usuario"
        tamanho="lg"
        autoFocus
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        maxLength={TAMANHO_MAXIMO_DO_USUARIO}
        required
        readOnly={enviando}
        value={usuario}
        erro={erro}
        onChange={(evento) => alterar(evento.target.value)}
      />
      <Botao type="submit" tamanho="lg" icone={Send} iconeNoFim larguraTotal className={styles.entrar} carregando={enviando}>
        {enviando ? 'Enviando…' : 'Enviar pedido ao síndico'}
      </Botao>
      <p className={styles.ajuda}>
        <Link className={styles.voltar} to={caminhos.login}>
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          Voltar para o login
        </Link>
      </p>
    </form>
  );
}

function PedidoEnviado({ usuario }: { usuario: string }) {
  const navegar = useNavigate();
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => titulo.current?.focus(), []);

  return (
    <div className={styles.formulario}>
      <MarcaAplicacao />
      <header className={styles.abertura}>
        <h1 ref={titulo} className={styles.titulo} tabIndex={-1}>
          Pedido enviado
        </h1>
        <p className={styles.condominio}>
          Se <strong>{usuario}</strong> tiver cadastro, o síndico já recebeu
        </p>
      </header>
      <ol className={styles.passos}>
        {PROXIMOS_PASSOS.map((passo, indice) => (
          <li key={passo.titulo}>
            <span className={styles.numero} aria-hidden="true">
              {indice + 1}
            </span>
            <div>
              <strong>{passo.titulo}</strong>
              <p>{passo.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <Botao tamanho="lg" icone={ArrowLeft} larguraTotal className={styles.entrar} onClick={() => navegar(caminhos.login)}>
        Voltar para o login
      </Botao>
      <p className={styles.ajuda}>A senha atual continua valendo até o síndico gerar outra.</p>
    </div>
  );
}
