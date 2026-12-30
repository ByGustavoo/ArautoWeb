import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { CircleCheck, Clock, LockKeyhole, UserRound } from 'lucide-react';
import { Link, useMatch } from 'react-router-dom';
import { ErroApi } from '@/api/ErroApi';
import { BotaoTema } from '@/components/comum/BotaoTema';
import { MarcaAplicacao } from '@/components/comum/MarcaAplicacao';
import { TextoEmPalavras } from '@/components/comum/TextoEmPalavras';
import { AvisoDeBloqueio } from '@/components/login/AvisoDeBloqueio';
import { BotaoEntrar } from '@/components/login/BotaoEntrar';
import { MaqueteCondominio } from '@/components/login/MaqueteCondominio';
import type { RespostaNoPortao } from '@/components/login/MaqueteCondominio';
import { espalharTema } from '@/components/login/transicaoDoTema';
import { Aviso } from '@/components/ui/Aviso';
import { CampoSenha } from '@/components/ui/CampoSenha';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { useContagemRegressiva } from '@/hooks/useContagemRegressiva';
import { useMomentoDoLogin } from '@/hooks/useMomentoDoLogin';
import { usePecasQueDeslizam } from '@/hooks/usePecasQueDeslizam';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useNomeDoCondominio } from '@/providers/ProvedorCondominio';
import { useSessao } from '@/providers/ProvedorSessao';
import { primeiroNome } from '@/regras/passagemDeTurno';
import { normalizarLogin, validarLogin } from '@/regras/validacaoLogin';
import type { ErrosLogin } from '@/regras/validacaoLogin';
import { caminhos } from '@/routes/caminhos';
import type { LoginRequestDTO, UsuarioResponseDTO } from '@/types/dto/usuario';
import { formatarHora } from '@/utils/datas';
import { formatarContagem } from '@/utils/formatarContagem';
import { FormularioDeSenha } from './FormularioDeSenha';
import { PedirNovaSenha } from './PedirNovaSenha';
import styles from './PaginaLogin.module.css';

const RECUSAS_DO_LOGIN = [401, 429];
const FALHA_INESPERADA = 'Não foi possível entrar agora. Tente de novo.';

interface Bloqueio {
  usuario: string;
  fim: number;
  total: number;
}

export function PaginaLogin() {
  const pedindoSenha = useMatch(caminhos.pedirSenha) !== null;
  useTituloDaAba(pedindoSenha ? 'Pedir nova senha' : 'Entrar');
  const nomeDoCondominio = useNomeDoCondominio();
  const { entrar, turnoPassado, sessaoExpirada } = useSessao();
  const proximoPorteiro = turnoPassado?.proximoPorteiro ?? null;
  const usuarioSugerido = proximoPorteiro?.usuario ?? sessaoExpirada?.usuario.usuario ?? '';
  const [dados, setDados] = useState<LoginRequestDTO>({ usuario: usuarioSugerido, senha: '' });
  const [erros, setErros] = useState<ErrosLogin>({});
  const [recusa, setRecusa] = useState<{ mensagem: string; credenciais: boolean } | null>(null);
  const [entrando, setEntrando] = useState(false);
  const [novato, setNovato] = useState<UsuarioResponseDTO | null>(null);
  const [bloqueio, setBloqueio] = useState<Bloqueio | null>(null);
  const falta = useContagemRegressiva(bloqueio?.fim ?? null);
  const doBloqueado = bloqueio !== null && bloqueio.usuario === normalizarLogin(dados).usuario;
  const bloqueado = doBloqueado && falta > 0;
  const { momento, quemEntra, despedir } = useMomentoDoLogin(novato ? 'senha' : pedindoSenha ? 'pedido' : 'login');
  const painel = usePecasQueDeslizam<HTMLElement>(momento === 'saindo');
  const credenciaisRecusadas = recusa?.credenciais ?? false;
  const resposta = useMemo<RespostaNoPortao | null>(() => {
    if (quemEntra) return { tipo: 'liberada', detalhe: `Olá, ${primeiroNome(quemEntra.nome)}` };
    return credenciaisRecusadas ? { tipo: 'recusada', detalhe: 'Confira o usuário e a senha' } : null;
  }, [quemEntra, credenciaisRecusadas]);
  const campoUsuario = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!pedindoSenha) return;
    setErros({});
    setRecusa(null);
  }, [pedindoSenha]);

  const alterar = (campo: keyof LoginRequestDTO, valor: string) => {
    const proximos = { ...dados, [campo]: valor };
    setDados(proximos);
    setRecusa(null);
    if (erros[campo]) setErros({ ...erros, [campo]: validarLogin(proximos)[campo] });
  };

  const recomecar = (usuario: string) => {
    setDados({ usuario, senha: '' });
    setErros({});
    setRecusa(null);
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (entrando || bloqueado) return;

    const encontrados = validarLogin(dados);
    setErros(encontrados);
    setRecusa(null);
    if (encontrados.usuario || encontrados.senha) {
      (encontrados.usuario ? campoUsuario : campoSenha).current?.focus();
      return;
    }

    setEntrando(true);
    try {
      const { usuario, senhaProvisoria } = await entrar(normalizarLogin(dados), despedir);
      if (senhaProvisoria) setNovato(usuario);
    } catch (erro) {
      const credenciais = erro instanceof ErroApi && RECUSAS_DO_LOGIN.includes(erro.status);
      const espera = erro instanceof ErroApi ? erro.esperaEmSegundos : null;
      flushSync(() => {
        if (espera) {
          setBloqueio({ usuario: normalizarLogin(dados).usuario, fim: Date.now() + espera * 1000, total: espera });
        } else {
          setRecusa({ mensagem: credenciais ? erro.message : FALHA_INESPERADA, credenciais });
        }
        setEntrando(false);
      });
      campoSenha.current?.focus();
      campoSenha.current?.select();
    }
  };

  return (
    <div className={styles.tela} data-momento={momento ?? undefined} aria-busy={momento === 'saindo' || undefined}>
      <main ref={painel} className={styles.painel}>
        {novato ? (
          <FormularioDeSenha usuario={novato} senhaProvisoria={dados.senha} aoAbrir={despedir} saindo={momento === 'saindo'} />
        ) : pedindoSenha ? (
          <PedirNovaSenha usuarioDigitado={dados.usuario} aoEnviar={recomecar} />
        ) : (
          <form className={styles.formulario} onSubmit={enviar} noValidate>
            <MarcaAplicacao />
            <header className={styles.abertura}>
              <h1 className={styles.titulo}>
                <TextoEmPalavras texto="Entrar na portaria" />
              </h1>
              <p className={styles.condominio}>
                <TextoEmPalavras texto={nomeDoCondominio} />
              </p>
            </header>
            {turnoPassado ? (
              <Aviso
                tom="positivo"
                compacto
                icone={CircleCheck}
                titulo={`Turno passado às ${formatarHora(turnoPassado.em)}`}
                role="status"
              >
                {proximoPorteiro
                  ? `${primeiroNome(proximoPorteiro.nome)}, entre com a sua senha para assumir.`
                  : 'Quem vai assumir já pode entrar.'}
              </Aviso>
            ) : sessaoExpirada ? (
              <Aviso tom="alerta" compacto icone={Clock} titulo="Sua sessão acabou" role="status">
                {sessaoExpirada.motivo ? <span>{sessaoExpirada.motivo}</span> : null}
                <span>Digite a senha para voltar de onde parou.</span>
              </Aviso>
            ) : null}
            {bloqueado ? <AvisoDeBloqueio falta={falta} total={bloqueio.total} /> : null}
            <CampoTexto
              ref={campoUsuario}
              icone={UserRound}
              className={recusa?.credenciais ? styles.recusado : undefined}
              rotulo="Usuário"
              name="usuario"
              tamanho="lg"
              autoFocus={!dados.usuario}
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              readOnly={entrando}
              value={dados.usuario}
              erro={erros.usuario}
              invalido={recusa?.credenciais}
              onChange={(evento) => alterar('usuario', evento.target.value)}
            />
            <CampoSenha
              ref={campoSenha}
              icone={LockKeyhole}
              className={recusa?.credenciais ? styles.recusado : undefined}
              rotulo="Senha"
              name="senha"
              tamanho="lg"
              autoFocus={Boolean(dados.usuario)}
              autoComplete="current-password"
              required
              readOnly={entrando}
              value={dados.senha}
              erro={erros.senha ?? recusa?.mensagem}
              invalido={recusa?.credenciais}
              onChange={(evento) => alterar('senha', evento.target.value)}
            />
            <BotaoEntrar
              fase={momento === 'saindo' ? 'liberado' : entrando ? 'conferindo' : 'pronto'}
              rotulo={bloqueado ? `Aguarde ${formatarContagem(falta)}` : 'Entrar'}
              rotuloConferindo="Entrando…"
              className={styles.entrar}
              bloqueado={bloqueado}
            />
            <p className={styles.ajuda}>
              Esqueceu a senha?{' '}
              <Link className={styles.pedir} to={caminhos.pedirSenha}>
                Pedir uma nova ao síndico
              </Link>
            </p>
            <p className="visually-hidden" role="status">
              {doBloqueado && !bloqueado && !recusa ? 'Você já pode tentar de novo.' : recusa?.mensagem}
            </p>
          </form>
        )}
      </main>

      <MaqueteCondominio className={styles.cena} resposta={resposta} />
      <BotaoTema className={styles.tema} aoTrocar={espalharTema} />
    </div>
  );
}
