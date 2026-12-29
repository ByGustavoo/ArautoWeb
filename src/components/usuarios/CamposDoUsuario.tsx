import { useId } from 'react';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { Ficha } from '@/components/ui/Ficha';
import type { ControleDoFormulario } from '@/hooks/useFormularioDeUsuario';
import { TAMANHO_MAXIMO_DO_USUARIO, TURNOS_PRONTOS, completarHora, mascararHora } from '@/regras/usuarios';
import type { OpcaoDeTurno } from '@/regras/usuarios';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import { EscolhaDePerfil } from './EscolhaDePerfil';
import styles from './Usuarios.module.css';

const TURNOS: { valor: OpcaoDeTurno; rotulo: string }[] = [
  { valor: 'SEM_HORARIO', rotulo: 'Sem horário fixo' },
  ...TURNOS_PRONTOS.map((turno) => ({ valor: turno, rotulo: turno })),
  { valor: 'OUTRO', rotulo: 'Outro horário' },
];

const HORAS = [
  { campo: 'inicio' as const, rotulo: 'Início', exemplo: 'Ex.: 07:00' },
  { campo: 'fim' as const, rotulo: 'Fim', exemplo: 'Ex.: 15:00' },
];

interface CamposDoUsuarioProps {
  controle: ControleDoFormulario;
  dicaDoUsuario?: string;
  focarNoNome?: boolean;
  perfilTravado?: boolean;
}

export function CamposDoUsuario({
  controle: { formulario, idDe, erroDe, mudar, tentar },
  dicaDoUsuario,
  focarNoNome = false,
  perfilTravado = false,
}: CamposDoUsuarioProps) {
  const idDoTurno = useId();
  const { nome, usuario, perfil, turno } = formulario;

  return (
    <>
      <div className={styles.dupla}>
        <CampoTexto
          id={idDe('nome')}
          rotulo="Nome completo"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          autoFocus={focarNoNome}
          spellCheck={false}
          erro={erroDe('nome')}
          value={nome}
          onChange={(evento) => mudar({ nome: evento.target.value })}
          onBlur={() => {
            if (!nome.trim()) return;
            tentar('nome');
            if (usuario) tentar('usuario');
          }}
        />
        <CampoTexto
          id={idDe('usuario')}
          rotulo="Usuário"
          maxLength={TAMANHO_MAXIMO_DO_USUARIO}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          dica={dicaDoUsuario}
          erro={erroDe('usuario')}
          value={usuario}
          onChange={(evento) => mudar({ usuario: evento.target.value })}
          onBlur={() => usuario.trim() && tentar('usuario')}
        />
      </div>
      <EscolhaDePerfil valor={perfil} travado={perfilTravado} aoMudar={(novo) => mudar({ perfil: novo })} />
      {perfil === 'PORTEIRO' ? (
        <div className={styles.grupo} role="group" aria-labelledby={idDoTurno}>
          <p className={styles.rotulo} id={idDoTurno}>
            Turno <span>(opcional)</span>
          </p>
          <div className={styles.turnos}>
            {TURNOS.map(({ valor, rotulo }) => (
              <Ficha
                key={valor}
                rotulo={rotulo}
                marcada={turno === valor}
                aoClicar={() => mudar({ turno: valor })}
              />
            ))}
          </div>
          {turno === 'OUTRO' ? (
            <div className={styles.horas}>
              {HORAS.map(({ campo, rotulo, exemplo }) => (
                <CampoTexto
                  key={campo}
                  id={idDe(campo)}
                  rotulo={rotulo}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={exemplo}
                  erro={erroDe(campo)}
                  value={formulario[campo]}
                  onChange={(evento) => mudar({ [campo]: mascararHora(evento.target.value) })}
                  onBlur={() => {
                    if (!formulario[campo]) return;
                    mudar({ [campo]: completarHora(formulario[campo]) });
                    tentar(campo);
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
