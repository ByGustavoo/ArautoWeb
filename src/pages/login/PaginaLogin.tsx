import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { ArrowRight, CircleCheck } from 'lucide-react';
import { BotaoTema } from '@/components/comum/BotaoTema';
import { MarcaAplicacao } from '@/components/comum/MarcaAplicacao';
import { MaqueteCondominio } from '@/components/login/MaqueteCondominio';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoSenha } from '@/components/ui/CampoSenha';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useNomeDoCondominio } from '@/providers/ProvedorCondominio';
import { useSessao } from '@/providers/ProvedorSessao';
import { primeiroNome } from '@/regras/passagemDeTurno';
import { normalizarLogin, validarLogin } from '@/regras/validacaoLogin';
import type { ErrosLogin } from '@/regras/validacaoLogin';
import { ErroCredenciais } from '@/services/autenticacaoService';
import type { LoginRequestDTO, UsuarioResponseDTO } from '@/types/dto/usuario';
import { formatarHora } from '@/utils/datas';
import { FormularioDeSenha } from './FormularioDeSenha';
import styles from './PaginaLogin.module.css';

const FALHA_INESPERADA = 'Não foi possível entrar agora. Tente de novo.';

export function PaginaLogin() {
  useTituloDaAba('Entrar');
  const nomeDoCondominio = useNomeDoCondominio();
  const { entrar, turnoPassado } = useSessao();
  const proximoPorteiro = turnoPassado?.proximoPorteiro ?? null;
  const [dados, setDados] = useState<LoginRequestDTO>({ usuario: proximoPorteiro?.usuario ?? '', senha: '' });
  const [erros, setErros] = useState<ErrosLogin>({});
  const [recusa, setRecusa] = useState<{ mensagem: string; credenciais: boolean } | null>(null);
  const [entrando, setEntrando] = useState(false);
  const [novato, setNovato] = useState<UsuarioResponseDTO | null>(null);
  const campoUsuario = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);

  const alterar = (campo: keyof LoginRequestDTO, valor: string) => {
    const proximos = { ...dados, [campo]: valor };
    setDados(proximos);
    setRecusa(null);
    if (erros[campo]) setErros({ ...erros, [campo]: validarLogin(proximos)[campo] });
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (entrando) return;

    const encontrados = validarLogin(dados);
    setErros(encontrados);
    setRecusa(null);
    if (encontrados.usuario || encontrados.senha) {
      (encontrados.usuario ? campoUsuario : campoSenha).current?.focus();
      return;
    }

    setEntrando(true);
    try {
      const { usuario, senhaProvisoria } = await entrar(normalizarLogin(dados));
      if (senhaProvisoria) setNovato(usuario);
    } catch (erro) {
      const credenciais = erro instanceof ErroCredenciais;
      flushSync(() => {
        setRecusa({ mensagem: credenciais ? erro.message : FALHA_INESPERADA, credenciais });
        setEntrando(false);
      });
      campoSenha.current?.focus();
      campoSenha.current?.select();
    }
  };

  return (
    <div className={styles.tela}>
      <main className={styles.painel}>
        {novato ? (
          <FormularioDeSenha usuario={novato} senhaProvisoria={dados.senha} />
        ) : (
          <form className={styles.formulario} onSubmit={enviar} noValidate>
            <MarcaAplicacao />
            <header className={styles.abertura}>
              <h1 className={styles.titulo}>Entrar na portaria</h1>
              <p className={styles.condominio}>{nomeDoCondominio}</p>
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
            ) : null}
            <CampoTexto
              ref={campoUsuario}
              rotulo="Usuário"
              name="usuario"
              tamanho="lg"
              autoFocus={!proximoPorteiro}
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
              rotulo="Senha"
              name="senha"
              tamanho="lg"
              autoFocus={proximoPorteiro !== null}
              autoComplete="current-password"
              required
              readOnly={entrando}
              value={dados.senha}
              erro={erros.senha ?? recusa?.mensagem}
              invalido={recusa?.credenciais}
              onChange={(evento) => alterar('senha', evento.target.value)}
            />
            <Botao type="submit" tamanho="lg" icone={ArrowRight} iconeNoFim larguraTotal className={styles.entrar} carregando={entrando}>
              {entrando ? 'Entrando…' : 'Entrar'}
            </Botao>
            <p className={styles.ajuda}>Esqueceu a senha? Peça uma nova ao síndico.</p>
            <p className="visually-hidden" role="status">
              {recusa?.mensagem}
            </p>
          </form>
        )}
      </main>

      <MaqueteCondominio className={styles.cena} />
      <BotaoTema className={styles.tema} />
    </div>
  );
}
