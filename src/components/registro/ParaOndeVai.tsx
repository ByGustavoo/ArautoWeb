import { useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import {
  BLOCOS_AO_LADO_DO_TITULO,
  acharVizinha,
  agruparPorAndar,
  contarColunas,
  listarOpcoesDeBloco,
  unidadesDoBloco,
} from '@/regras/escolhaDeApartamento';
import { FILTRO_DE_CASAS, filtroDaUnidade } from '@/regras/unidades';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { PERGUNTAS } from './BarraDePassos';
import styles from './ParaOndeVai.module.css';

interface ParaOndeVaiProps {
  unidades: UnidadeResponseDTO[];
  escolhida: UnidadeResponseDTO | null;
  dica: string | null;
  aoEscolher: (unidade: UnidadeResponseDTO) => void;
}

function comoEscolher(saoCasas: boolean, temAndares: boolean): string {
  if (saoCasas) return 'Toque na casa';
  return temAndares ? 'Toque no bloco, no andar e no apartamento' : 'Toque no bloco e depois no apartamento';
}

export function ParaOndeVai({ unidades, escolhida, dica, aoEscolher }: ParaOndeVaiProps) {
  const blocos = listarOpcoesDeBloco(unidades);
  const [bloco, setBloco] = useState(escolhida ? filtroDaUnidade(escolhida.unidade) : (blocos[0]?.valor ?? ''));
  const [grupoTocado, setGrupoTocado] = useState<number | null>(null);

  const doBloco = unidadesDoBloco(unidades, bloco);
  const colunas = contarColunas(doBloco);
  const grupos = agruparPorAndar(doBloco);
  const grupoDaEscolhida = grupos.findIndex((grupo) => escolhida && grupo.unidades.includes(escolhida));
  const grupo = grupoTocado ?? Math.max(0, grupoDaEscolhida);
  const visiveis = grupos[grupo]?.unidades ?? [];

  const escolhaDeBloco =
    blocos.length > 1 ? (
      <Opcoes
        rotulo="Bloco"
        opcoes={blocos}
        valor={bloco}
        aoEscolher={(novo) => {
          setBloco(novo);
          setGrupoTocado(null);
        }}
      />
    ) : null;
  const escolhaDeAndar =
    grupos.length > 1 ? (
      <Opcoes
        rotulo="Andar"
        opcoes={grupos.map(({ rotulo }, indice) => ({ valor: String(indice), rotulo }))}
        valor={String(grupo)}
        aoEscolher={(novo) => setGrupoTocado(Number(novo))}
      />
    ) : null;
  const blocoAoLado = blocos.length <= BLOCOS_AO_LADO_DO_TITULO;

  const andarComAsSetas = (evento: KeyboardEvent<HTMLDivElement>) => {
    const botoes = [...evento.currentTarget.querySelectorAll('button')];
    const atual = botoes.findIndex((botao) => botao === document.activeElement);
    const naLinha = botoes.filter((botao) => botao.offsetTop === botoes[0]?.offsetTop).length;
    const vizinha = atual < 0 ? null : acharVizinha(evento.key, atual, botoes.length, naLinha);
    if (vizinha === null) return;
    evento.preventDefault();
    botoes[vizinha]?.focus();
  };

  return (
    <div className={styles.paraOnde}>
      <div className={styles.cabecalho}>
        <header className={styles.topo}>
          <h2 tabIndex={-1} data-foco={escolhida ? undefined : true}>
            {PERGUNTAS[1]}
          </h2>
          <p>{dica ?? comoEscolher(bloco === FILTRO_DE_CASAS, grupos.length > 1)}</p>
        </header>
        {blocoAoLado ? escolhaDeBloco : escolhaDeAndar}
      </div>
      {blocoAoLado ? escolhaDeAndar : escolhaDeBloco}
      <div
        key={`${bloco}-${grupo}`}
        className={juntarClasses(styles.unidades, colunas < 6 && styles.largas)}
        style={{ '--colunas': colunas } as CSSProperties}
        role="group"
        aria-label="Apartamentos e casas"
        onKeyDown={andarComAsSetas}
      >
        {visiveis.map((opcao) => {
          const { unidade, moradores } = opcao;
          const marcada = opcao === escolhida;
          const morador = moradores[0]?.nome ?? 'Vazio';
          return (
            <button
              key={chaveDaUnidade(unidade)}
              type="button"
              className={styles.unidade}
              aria-pressed={marcada}
              aria-label={`${formatarUnidade(unidade)}, ${morador}`}
              data-foco={marcada || undefined}
              onClick={() => aoEscolher(opcao)}
            >
              <strong>{'casa' in unidade ? unidade.casa : unidade.apartamento}</strong>
              <span>{morador}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface OpcoesProps {
  rotulo: string;
  opcoes: { valor: string; rotulo: string }[];
  valor: string;
  aoEscolher: (valor: string) => void;
}

function Opcoes({ rotulo, opcoes, valor, aoEscolher }: OpcoesProps) {
  return (
    <div className={styles.opcoes} role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          aria-pressed={opcao.valor === valor}
          onClick={() => aoEscolher(opcao.valor)}
        >
          {opcao.rotulo}
        </button>
      ))}
    </div>
  );
}
