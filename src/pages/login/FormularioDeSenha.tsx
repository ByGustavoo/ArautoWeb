import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CircleX, LockKeyhole } from 'lucide-react';
import { MarcaAplicacao } from '@/components/comum/MarcaAplicacao';
import { TextoEmPalavras } from '@/components/comum/TextoEmPalavras';
import { BotaoEntrar } from '@/components/login/BotaoEntrar';
import { Aviso } from '@/components/ui/Aviso';
import { CampoSenha } from '@/components/ui/CampoSenha';
import { useEnvio } from '@/hooks/useEnvio';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useSessao } from '@/providers/ProvedorSessao';
import type { AoAbrir } from '@/providers/ProvedorSessao';
import { primeiroNome } from '@/regras/passagemDeTurno';
import { TAMANHO_MAXIMO_DA_SENHA, TAMANHO_MINIMO_DA_SENHA, validarNovaSenha } from '@/regras/usuarios';
import type { ErrosDaSenha, FormularioDeSenha as Formulario } from '@/regras/usuarios';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import styles from './PaginaLogin.module.css';

interface FormularioDeSenhaProps {
  usuario: UsuarioResponseDTO;
  senhaProvisoria: string;
  saindo: boolean;
  aoAbrir: AoAbrir;
}

export function FormularioDeSenha({ usuario, senhaProvisoria, saindo, aoAbrir }: FormularioDeSenhaProps) {
  useTituloDaAba('Crie a sua senha');
  const { criarSenha } = useSessao();
  const { enviando, falhou, enviar } = useEnvio();
  const [dados, setDados] = useState<Formulario>({ novaSenha: '', repetida: '' });
  const [erros, setErros] = useState<ErrosDaSenha>({});
  const campoNova = useRef<HTMLInputElement>(null);
  const campoRepetida = useRef<HTMLInputElement>(null);

  const alterar = (campo: keyof Formulario, valor: string) => {
    const proximos = { ...dados, [campo]: valor };
    setDados(proximos);
    if (erros.novaSenha || erros.repetida) setErros(validarNovaSenha(proximos, senhaProvisoria));
  };

  const confirmar = (evento: FormEvent) => {
    evento.preventDefault();
    const encontrados = validarNovaSenha(dados, senhaProvisoria);
    setErros(encontrados);
    if (encontrados.novaSenha) campoNova.current?.focus();
    else if (encontrados.repetida) campoRepetida.current?.focus();
    else enviar(() => criarSenha({ usuario: usuario.usuario, senhaProvisoria, novaSenha: dados.novaSenha }, aoAbrir));
  };

  return (
    <form className={styles.formulario} onSubmit={confirmar} noValidate>
      <MarcaAplicacao />
      <header className={styles.abertura} role="status">
        <h1 className={styles.titulo}>
          <TextoEmPalavras texto="Crie a sua senha" />
        </h1>
        <p className={styles.condominio}>
          {primeiroNome(usuario.nome)}, a senha provisória só vale para este acesso
        </p>
      </header>
      <input type="hidden" name="usuario" autoComplete="username" value={usuario.usuario} />
      {falhou ? (
        <Aviso tom="negativo" compacto icone={CircleX} titulo="Não foi possível salvar" role="alert">
          A senha não mudou. Tente de novo.
        </Aviso>
      ) : null}
      <CampoSenha
        ref={campoNova}
        icone={LockKeyhole}
        rotulo="Nova senha"
        name="nova-senha"
        tamanho="lg"
        autoFocus
        autoComplete="new-password"
        maxLength={TAMANHO_MAXIMO_DA_SENHA}
        required
        readOnly={enviando}
        value={dados.novaSenha}
        erro={erros.novaSenha}
        onChange={(evento) => alterar('novaSenha', evento.target.value)}
      />
      <CampoSenha
        ref={campoRepetida}
        icone={LockKeyhole}
        rotulo="Repita a nova senha"
        name="repetir-senha"
        tamanho="lg"
        autoComplete="new-password"
        maxLength={TAMANHO_MAXIMO_DA_SENHA}
        required
        readOnly={enviando}
        value={dados.repetida}
        erro={erros.repetida}
        onChange={(evento) => alterar('repetida', evento.target.value)}
      />
      <BotaoEntrar
        fase={saindo ? 'liberado' : enviando ? 'conferindo' : 'pronto'}
        rotulo="Salvar e entrar"
        rotuloConferindo="Salvando…"
        className={styles.entrar}
      />
      <p className={styles.ajuda}>Use pelo menos {TAMANHO_MINIMO_DA_SENHA} letras ou números.</p>
    </form>
  );
}
