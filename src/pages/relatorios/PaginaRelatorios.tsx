import { GraficoCarregando, GraficoDeEntradas } from '@/components/indicadores/GraficoDeEntradas';
import { RankingCarregando, RankingDeUnidades } from '@/components/indicadores/RankingDeUnidades';
import { TelaDoPeriodo } from '@/components/indicadores/TelaDoPeriodo';
import { descreverDatasComAno, somarUnidades } from '@/regras/movimentoNoPeriodo';
import { buscarRelatorio } from '@/services/relatoriosService';
import type { RelatorioResponseDTO } from '@/types/dto/dashboard';
import { formatarNumero } from '@/utils/formatarNumero';
import styles from './PaginaRelatorios.module.css';

const TITULO_DAS_VISITAS = 'Unidades que mais recebem visitas';
const TITULO_DAS_ENCOMENDAS = 'Unidades que mais recebem encomendas';
const UNIDADES_VISIVEIS = 6;

export function PaginaRelatorios() {
  return (
    <TelaDoPeriodo
      titulo="Relatórios"
      tituloDaFalha="Não foi possível carregar os relatórios"
      descrever={(periodo) => `${periodo.inicio === periodo.fim ? 'Em' : 'De'} ${descreverDatasComAno(periodo)}`}
      buscar={buscarRelatorio}
      esqueleto={(dias) => <RelatorioCarregando dias={dias} />}
    >
      {(dados) => <Relatorio {...dados} />}
    </TelaDoPeriodo>
  );
}

function RelatorioCarregando({ dias }: { dias: number }) {
  return (
    <div className={styles.relatorio}>
      <GraficoCarregando dias={dias} />
      <div className={styles.rankings}>
        <RankingCarregando titulo={TITULO_DAS_VISITAS} linhas={UNIDADES_VISIVEIS} />
        <RankingCarregando titulo={TITULO_DAS_ENCOMENDAS} linhas={UNIDADES_VISIVEIS} />
      </div>
    </div>
  );
}

function descreverTotal(total: number, singular: string, plural: string): string {
  return `${formatarNumero(total)} ${total === 1 ? singular : plural} no total`;
}

function Relatorio({ entradasPorDia, visitasPorUnidade, encomendasPorUnidade }: RelatorioResponseDTO) {
  return (
    <div className={styles.relatorio}>
      <GraficoDeEntradas dias={entradasPorDia} />
      <div className={styles.rankings}>
        <RankingDeUnidades
          titulo={TITULO_DAS_VISITAS}
          medida={descreverTotal(somarUnidades(visitasPorUnidade), 'entrada', 'entradas')}
          unidades={visitasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          vazio={{ titulo: 'Nenhuma entrada no período', texto: 'Escolha um período maior.' }}
        />
        <RankingDeUnidades
          titulo={TITULO_DAS_ENCOMENDAS}
          medida={descreverTotal(somarUnidades(encomendasPorUnidade), 'encomenda', 'encomendas')}
          unidades={encomendasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          vazio={{ titulo: 'Nenhuma encomenda no período', texto: 'Escolha um período maior.' }}
        />
      </div>
    </div>
  );
}
