import { GraficoDeEntradas } from '@/components/indicadores/GraficoDeEntradas';
import { RankingDeUnidades } from '@/components/indicadores/RankingDeUnidades';
import { TelaDoPeriodo } from '@/components/indicadores/TelaDoPeriodo';
import { descreverDatasComAno, somarUnidades } from '@/regras/movimentoNoPeriodo';
import { buscarRelatorio } from '@/services/relatoriosService';
import type { RelatorioResponseDTO } from '@/types/dto/dashboard';
import { formatarNumero } from '@/utils/formatarNumero';
import styles from './PaginaRelatorios.module.css';

const UNIDADES_VISIVEIS = 6;

export function PaginaRelatorios() {
  return (
    <TelaDoPeriodo
      titulo="Relatórios"
      tituloDaFalha="Não foi possível carregar os relatórios"
      periodoEmFichas
      descrever={(periodo) => `${periodo.inicio === periodo.fim ? 'Em' : 'De'} ${descreverDatasComAno(periodo)}`}
      buscar={buscarRelatorio}
    >
      {(dados) => <Relatorio {...dados} />}
    </TelaDoPeriodo>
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
          titulo="Unidades que mais recebem visitas"
          medida={descreverTotal(somarUnidades(visitasPorUnidade), 'entrada', 'entradas')}
          unidades={visitasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          vazio={{ titulo: 'Nenhuma entrada no período', texto: 'Escolha um período maior.' }}
        />
        <RankingDeUnidades
          titulo="Unidades que mais recebem encomendas"
          medida={descreverTotal(somarUnidades(encomendasPorUnidade), 'encomenda', 'encomendas')}
          unidades={encomendasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          vazio={{ titulo: 'Nenhuma encomenda no período', texto: 'Escolha um período maior.' }}
        />
      </div>
    </div>
  );
}
