import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { unidadeCombina } from '@/regras/filtroDeUnidades';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import campo from './Campo.module.css';
import { ErroDoCampo } from './ErroDoCampo';
import styles from './SeletorDeUnidade.module.css';

interface SeletorDeUnidadeProps {
  rotulo: string;
  unidades: UnidadeResponseDTO[];
  escolhida: UnidadeResponseDTO | null;
  aoEscolher: (unidade: UnidadeResponseDTO) => void;
  erro?: string;
  idCampo: string;
  textoVazio?: string;
  icone?: LucideIcon;
}

export function SeletorDeUnidade({
  rotulo,
  unidades,
  escolhida,
  aoEscolher,
  erro,
  idCampo,
  textoVazio = 'Escolha a unidade',
  icone: Icone,
}: SeletorDeUnidadeProps) {
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState<string | null>(null);
  const [ativa, setAtiva] = useState(0);
  const lista = useRef<HTMLUListElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const idLista = useId();
  const idErro = `${idCampo}-erro`;
  const nomeDaEscolhida = escolhida ? formatarUnidade(escolhida.unidade) : '';
  const opcoes = texto === null ? unidades : unidades.filter(({ unidade }) => unidadeCombina(unidade, texto));

  useEffect(() => {
    if (aberto) lista.current?.querySelector('[data-ativa]')?.scrollIntoView({ block: 'nearest' });
  }, [aberto, ativa]);

  const abrir = () => {
    if (aberto) return;
    setAtiva(Math.max(0, unidades.findIndex((opcao) => opcao === escolhida)));
    setAberto(true);
  };
  const fechar = () => {
    setAberto(false);
    setTexto(null);
  };
  const escolher = (opcao: UnidadeResponseDTO | undefined) => {
    if (!opcao) return;
    aoEscolher(opcao);
    fechar();
  };

  const aoTeclar = (evento: KeyboardEvent) => {
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      if (!aberto) abrir();
      else {
        const passo = evento.key === 'ArrowDown' ? 1 : -1;
        setAtiva((atual) => Math.min(Math.max(atual + passo, 0), opcoes.length - 1));
      }
    } else if (evento.key === 'Enter' && aberto) {
      evento.preventDefault();
      escolher(opcoes[ativa]);
    } else if (evento.key === 'Escape' && aberto) {
      evento.stopPropagation();
      fechar();
    }
  };

  return (
    <div className={campo.campo}>
      <div className={campo.topo}>
        <label className={campo.rotulo} htmlFor={idCampo}>
          {rotulo}
        </label>
      </div>
      <div className={styles.area}>
        <div className={juntarClasses(campo.controle, erro && campo.comErro)} onClick={() => entrada.current?.focus()}>
          {Icone ? <Icone className={styles.icone} size={17} strokeWidth={2} aria-hidden="true" /> : null}
          <input
            ref={entrada}
            id={idCampo}
            className={campo.entrada}
            role="combobox"
            aria-expanded={aberto}
            aria-controls={idLista}
            aria-autocomplete="list"
            aria-activedescendant={aberto && opcoes[ativa] ? `${idLista}-${ativa}` : undefined}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? idErro : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder={nomeDaEscolhida || textoVazio}
            value={texto ?? nomeDaEscolhida}
            onClick={abrir}
            onChange={(evento) => {
              setTexto(evento.target.value);
              setAtiva(0);
              setAberto(true);
            }}
            onKeyDown={aoTeclar}
            onBlur={fechar}
          />
          <ChevronDown
            className={juntarClasses(styles.seta, aberto && styles.setaAberta)}
            size={18}
            strokeWidth={2}
            aria-hidden="true"
            onMouseDown={(evento) => {
              evento.preventDefault();
              entrada.current?.focus();
              if (aberto) fechar();
              else abrir();
            }}
          />
        </div>
        {aberto ? (
          <ul
            ref={lista}
            id={idLista}
            className={styles.lista}
            role="listbox"
            aria-label={rotulo}
            onMouseDown={(evento) => evento.preventDefault()}
          >
            {opcoes.map((opcao, indice) => (
              <li
                key={chaveDaUnidade(opcao.unidade)}
                id={`${idLista}-${indice}`}
                className={styles.opcao}
                role="option"
                aria-selected={opcao === escolhida}
                data-ativa={indice === ativa || undefined}
                onMouseMove={() => setAtiva(indice)}
                onClick={() => escolher(opcao)}
              >
                <strong>{formatarUnidade(opcao.unidade)}</strong>
                <span>{opcao.moradores[0]?.nome ?? 'Sem moradores'}</span>
                {opcao === escolhida ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : null}
              </li>
            ))}
            {opcoes.length === 0 ? <li className={styles.nenhuma}>Nenhuma unidade com “{texto}”</li> : null}
          </ul>
        ) : null}
      </div>
      {erro ? <ErroDoCampo id={idErro}>{erro}</ErroDoCampo> : null}
    </div>
  );
}
