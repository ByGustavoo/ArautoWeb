import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, Users } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Iniciais } from '@/components/ui/Iniciais';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { descreverCargo } from '@/regras/registroDeAcoes';
import type { UsuarioDoRegistroResponseDTO } from '@/types/dto/registroDeAcoes';
import styles from './FiltrosDoRegistro.module.css';

const TODOS = 'Todos os usuários';

interface UsuarioDoRegistroProps {
  usuarios: UsuarioDoRegistroResponseDTO[];
  escolhido: string | null;
  aoMudar: (nome: string | null) => void;
}

export function UsuarioDoRegistro({ usuarios, escolhido, aoMudar }: UsuarioDoRegistroProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const [ativa, setAtiva] = useState(0);
  const idDaLista = useId();
  const opcoes = [null, ...usuarios];
  const nome = escolhido ?? TODOS;

  const escolher = (indice: number) => {
    aoMudar(opcoes[indice]?.nome ?? null);
    fechar();
    botao.current?.focus();
  };

  const aoTeclar = (evento: KeyboardEvent) => {
    const ultima = opcoes.length - 1;
    const destinos: Record<string, number> = { ArrowDown: ativa + 1, ArrowUp: ativa - 1, Home: 0, End: ultima };
    const destino = destinos[evento.key];
    if (destino !== undefined) setAtiva(Math.min(Math.max(destino, 0), ultima));
    else if (evento.key === 'Enter' || evento.key === ' ') escolher(ativa);
    else return;
    evento.preventDefault();
  };

  return (
    <div ref={area} className={styles.usuario} onBlur={aoSairDoFoco}>
      <Botao
        ref={botao}
        className={styles.botao}
        variante="secondary"
        icone={Users}
        aria-label={`Usuário: ${nome}`}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        onClick={() => {
          setAtiva(Math.max(0, opcoes.findIndex((opcao) => (opcao?.nome ?? null) === escolhido)));
          alternar();
        }}
      >
        <span className={styles.nome}>{nome}</span>
      </Botao>
      {aberto ? (
        <div
          ref={painel}
          className={styles.lista}
          role="listbox"
          aria-label="Usuário"
          aria-activedescendant={`${idDaLista}-${ativa}`}
          tabIndex={-1}
          onKeyDown={aoTeclar}
        >
          {opcoes.map((usuario, indice) => {
            const marcada = (usuario?.nome ?? null) === escolhido;
            return (
              <div
                key={usuario?.nome ?? TODOS}
                id={`${idDaLista}-${indice}`}
                className={styles.opcao}
                role="option"
                aria-selected={marcada}
                data-ativa={indice === ativa || undefined}
                onMouseMove={() => setAtiva(indice)}
                onClick={() => escolher(indice)}
              >
                {usuario ? <Iniciais nome={usuario.nome} /> : <Iniciais icone={Users} />}
                <span>
                  {usuario?.nome ?? TODOS}
                  {usuario ? <small>{descreverCargo(usuario)}</small> : null}
                </span>
                {marcada ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
