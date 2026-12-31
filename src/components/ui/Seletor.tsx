import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import { normalizarTexto } from '@/utils/normalizarTexto';
import campo from './Campo.module.css';
import { ErroDoCampo } from './ErroDoCampo';
import styles from './Seletor.module.css';
import lista from './SeletorDeUnidade.module.css';

interface OpcaoDoSeletor {
  valor: string;
  rotulo: string;
  detalhe?: string;
}

interface SeletorProps {
  id: string;
  rotulo: string;
  opcoes: OpcaoDoSeletor[];
  valor: string | null;
  textoVazio: string;
  aoMudar: (valor: string) => void;
  erro?: string;
  desabilitado?: boolean;
  icone?: LucideIcon;
}

export function Seletor({
  id,
  rotulo,
  opcoes,
  valor,
  textoVazio,
  aoMudar,
  erro,
  desabilitado = false,
  icone: Icone,
}: SeletorProps) {
  const [aberto, setAberto] = useState(false);
  const [ativa, setAtiva] = useState(0);
  const caixa = useRef<HTMLUListElement>(null);
  const idLista = useId();
  const idRotulo = `${id}-rotulo`;
  const idErro = `${id}-erro`;
  const escolhida = opcoes.find((opcao) => opcao.valor === valor);

  useEffect(() => {
    if (aberto) caixa.current?.querySelector('[data-ativa]')?.scrollIntoView({ block: 'nearest' });
  }, [aberto, ativa]);

  const abrir = () => {
    setAtiva(Math.max(0, opcoes.findIndex((opcao) => opcao.valor === valor)));
    setAberto(true);
  };
  const escolher = (opcao: OpcaoDoSeletor | undefined) => {
    if (opcao) aoMudar(opcao.valor);
    setAberto(false);
  };

  const aoTeclar = (evento: KeyboardEvent) => {
    const { key } = evento;
    if (key === 'Escape' && aberto) {
      evento.stopPropagation();
      setAberto(false);
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      evento.preventDefault();
      if (!aberto) return abrir();
      const ultima = opcoes.length - 1;
      const destinos: Record<string, number> = { ArrowDown: ativa + 1, ArrowUp: ativa - 1, Home: 0, End: ultima };
      setAtiva(Math.min(Math.max(destinos[key] ?? 0, 0), ultima));
    } else if (key === 'Enter' || key === ' ') {
      evento.preventDefault();
      if (aberto) escolher(opcoes[ativa]);
      else abrir();
    } else if (key.length === 1) {
      const achada = opcoes.findIndex((opcao) => normalizarTexto(opcao.rotulo).startsWith(normalizarTexto(key)));
      if (achada < 0) return;
      setAberto(true);
      setAtiva(achada);
    }
  };

  return (
    <div className={campo.campo}>
      <div className={campo.topo}>
        <span className={campo.rotulo} id={idRotulo}>
          {rotulo}
        </span>
      </div>
      <div className={lista.area}>
        <button
          id={id}
          type="button"
          role="combobox"
          className={juntarClasses(campo.controle, styles.botao, erro && campo.comErro)}
          aria-haspopup="listbox"
          aria-expanded={aberto}
          aria-controls={idLista}
          aria-activedescendant={aberto ? `${idLista}-${ativa}` : undefined}
          aria-labelledby={`${idRotulo} ${id}`}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idErro : undefined}
          disabled={desabilitado}
          onClick={() => (aberto ? setAberto(false) : abrir())}
          onKeyDown={aoTeclar}
          onBlur={() => setAberto(false)}
        >
          {Icone ? <Icone className={styles.icone} size={17} strokeWidth={2} aria-hidden="true" /> : null}
          <span className={juntarClasses(styles.texto, !escolhida && styles.vazio)}>
            {escolhida?.rotulo ?? textoVazio}
          </span>
          <ChevronDown
            className={juntarClasses(lista.seta, aberto && lista.setaAberta)}
            size={18}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
        {aberto ? (
          <ul
            ref={caixa}
            id={idLista}
            className={lista.lista}
            role="listbox"
            aria-labelledby={idRotulo}
            onMouseDown={(evento) => evento.preventDefault()}
          >
            {opcoes.map((opcao, indice) => (
              <li
                key={opcao.valor}
                id={`${idLista}-${indice}`}
                className={juntarClasses(lista.opcao, styles.opcao)}
                role="option"
                aria-selected={opcao === escolhida}
                data-ativa={indice === ativa || undefined}
                onMouseMove={() => setAtiva(indice)}
                onClick={() => escolher(opcao)}
              >
                <span>{opcao.rotulo}</span>
                {opcao.detalhe ? <small>{opcao.detalhe}</small> : null}
                {opcao === escolhida ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {erro ? <ErroDoCampo id={idErro}>{erro}</ErroDoCampo> : null}
    </div>
  );
}
