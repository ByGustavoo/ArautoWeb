import { useCallback, useRef, useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DetalheCarregando, DetalheDaEntrada } from '@/components/entradas/DetalheDaEntrada';
import { LinhaDoTempo, LinhaDoTempoCarregando } from '@/components/entradas/LinhaDoTempo';
import { NavegacaoPorDia } from '@/components/entradas/NavegacaoPorDia';
import tons from '@/components/entradas/Tons.module.css';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { FichasDeFiltro } from '@/components/ui/FichasDeFiltro';
import type { OpcaoDeFiltro } from '@/components/ui/FichasDeFiltro';
import styles from '@/components/ui/TelaComDetalhe.module.css';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useDadosVisiveis } from '@/hooks/useDadosVisiveis';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { lerDiaDoEndereco } from '@/regras/calendario';
import { descreverSemEscolha, filtrarEntradas, nomearEntradasDoDia, resumirEntradas } from '@/regras/entradas';
import type { FiltroDeEntradas } from '@/regras/entradas';
import { FILTRO_DAS_OUTRAS } from '@/routes/caminhos';
import { buscarEntradasDoDia } from '@/services/entradasService';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { juntarClasses } from '@/utils/juntarClasses';

const HOJE = AGORA_FICTICIO.slice(0, 10);

const BUSCA = 'Procurar por nome ou placa';

const FILTROS: OpcaoDeFiltro<FiltroDeEntradas>[] = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'VISITANTES', rotulo: 'Visitantes', tom: tons.visitante },
  { valor: 'ENTREGADORES', rotulo: 'Entregadores', tom: tons.entregador },
  { valor: 'OUTRAS', rotulo: 'Não entraram', tom: tons.negada },
];

export function PaginaEntradas() {
  useTituloDaAba('Entradas');
  const [parametros, setParametros] = useSearchParams();
  const dia = lerDiaDoEndereco(parametros.get('dia'), HOJE);
  const buscar = useCallback(() => buscarEntradasDoDia(dia), [dia]);
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscar, { comEsqueleto: true });
  const visiveis = useDadosVisiveis(dados, falhou);

  const filtroInicial = parametros.get('filtro') === FILTRO_DAS_OUTRAS ? 'OUTRAS' : 'TODAS';
  const mudarDia = (novo: string) => setParametros(novo === HOJE ? {} : { dia: novo });

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>{nomearEntradasDoDia(dia, HOJE)}</h1>
          <p aria-live="polite">
            {visiveis ? resumirEntradas(visiveis.entradas) : falhou ? '' : <Osso largura={210} />}
          </p>
        </div>
        <NavegacaoPorDia dia={dia} hoje={HOJE} primeiroDia={visiveis?.primeiroDia ?? null} aoMudar={mudarDia} />
      </header>
      {visiveis ? (
        <EntradasDoDia
          key={visiveis.dia}
          entradas={visiveis.entradas}
          filtroInicial={filtroInicial}
          aoAtualizar={atualizar}
        />
      ) : falhou ? (
        <section className={juntarClasses(styles.cartao, styles.semDados)}>
          <AvisoDaLista
            titulo="Não foi possível carregar as entradas"
            texto="Confira a conexão e tente de novo."
            acao={
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            }
          />
        </section>
      ) : (
        <EntradasCarregando filtro={filtroInicial} />
      )}
    </div>
  );
}

function EntradasCarregando({ filtro }: { filtro: FiltroDeEntradas }) {
  return (
    <Esqueleto className={styles.colunas}>
      <section className={styles.cartao}>
        <div className={styles.filtros}>
          <FichasDeFiltro opcoes={FILTROS} filtro={filtro} contar={() => <Osso largura="1.8ch" />} aoMudar={() => undefined} />
          <CampoBusca className={styles.busca} rotulo={BUSCA} valor="" aoMudar={() => undefined} />
        </div>
        <div className={styles.rolagem}>
          <LinhaDoTempoCarregando />
        </div>
      </section>
      <section className={juntarClasses(styles.cartao, styles.detalhe)}>
        <DetalheCarregando />
      </section>
    </Esqueleto>
  );
}

interface EntradasDoDiaProps {
  entradas: RegistroDeEntradaResponseDTO[];
  filtroInicial: FiltroDeEntradas;
  aoAtualizar: () => Promise<void>;
}

function EntradasDoDia({ entradas, filtroInicial, aoAtualizar }: EntradasDoDiaProps) {
  const [filtro, setFiltro] = useState<FiltroDeEntradas>(filtroInicial);
  const [busca, setBusca] = useState('');
  const [idEscolhida, setIdEscolhida] = useState<number | null>(null);
  const colunas = useRevelacao<HTMLDivElement>();
  const detalhe = useRef<HTMLElement>(null);
  const empilhada = useConsultaMidia('(max-width: 1239px)');

  const visiveis = filtrarEntradas(entradas, filtro, busca);
  const escolhida = visiveis.find(({ id }) => id === idEscolhida) ?? null;
  const mostrada = escolhida ?? visiveis[0] ?? null;

  const escolher = (id: number) => {
    setIdEscolhida(id);
    if (empilhada) requestAnimationFrame(() => detalhe.current?.scrollIntoView({ block: 'start' }));
  };

  const mostrarAnulada = async (id: number) => {
    setIdEscolhida(id);
    await aoAtualizar();
    if (filtro !== 'OUTRAS') setFiltro('TODAS');
  };

  return (
    <div ref={colunas} className={styles.colunas}>
      <section className={styles.cartao} aria-label="Lista de entradas">
        <div className={styles.filtros}>
          <FichasDeFiltro
            opcoes={FILTROS}
            filtro={filtro}
            contar={(valor) => filtrarEntradas(entradas, valor).length}
            aoMudar={setFiltro}
          />
          <CampoBusca className={styles.busca} rotulo={BUSCA} valor={busca} limpavel aoMudar={setBusca} />
        </div>
        <div className={styles.rolagem}>
          {visiveis.length > 0 ? (
            <LinhaDoTempo entradas={visiveis} idEscolhida={escolhida?.id ?? null} aoEscolher={escolher} />
          ) : busca.trim() ? (
            <AvisoDaLista
              titulo={`Nenhuma entrada com “${busca.trim()}”`}
              texto="Confira o nome ou a placa, ou procure em outro dia."
            />
          ) : (
            <AvisoDaLista titulo="Nenhuma entrada aqui" texto="Não houve registro deste tipo no dia." />
          )}
        </div>
      </section>
      <section ref={detalhe} className={juntarClasses(styles.cartao, styles.detalhe)} aria-label="Detalhes da entrada" data-revela-dentro>
        {mostrada ? (
          <DetalheDaEntrada
            key={mostrada.id}
            entrada={mostrada}
            aviso={escolhida ? null : descreverSemEscolha(mostrada, entradas)}
            aoEscolher={() => setIdEscolhida(mostrada.id)}
            aoAnular={() => mostrarAnulada(mostrada.id)}
          />
        ) : (
          <Aviso tom="neutro" icone={MousePointerClick} titulo="Nenhuma entrada para mostrar" />
        )}
      </section>
    </div>
  );
}
