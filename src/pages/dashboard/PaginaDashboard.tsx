import { EncomendasMaisAntigas } from '@/components/indicadores/EncomendasMaisAntigas';
import { GraficoDeEntradas } from '@/components/indicadores/GraficoDeEntradas';
import { NumerosDaPortaria } from '@/components/indicadores/NumerosDaPortaria';
import { RankingDeUnidades } from '@/components/indicadores/RankingDeUnidades';
import { TelaDoPeriodo } from '@/components/indicadores/TelaDoPeriodo';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { DIAS_PARA_DESTACAR_ENCOMENDA } from '@/regras/encomendas';
import { descreverNegadasDeHoje, descreverPeriodo, somarEntradas } from '@/regras/movimentoNoPeriodo';
import { buscarDashboard } from '@/services/dashboardService';
import type { DashboardResponseDTO } from '@/types/dto/dashboard';
import { formatarHora } from '@/utils/datas';
import { formatarNumero } from '@/utils/formatarNumero';
import styles from './PaginaDashboard.module.css';

const UNIDADES_VISIVEIS = 5;

export function PaginaDashboard() {
  return (
    <TelaDoPeriodo
      titulo="Dashboard"
      tituloDaFalha="Não foi possível carregar o Dashboard"
      descrever={(periodo) => `Movimento da portaria ${descreverPeriodo(periodo, AGORA_FICTICIO)}`}
      buscar={buscarDashboard}
    >
      {(dados) => <Indicadores {...dados} />}
    </TelaDoPeriodo>
  );
}

function Indicadores({
  entradasPorDia,
  entradasNegadas,
  entradasDeHoje,
  negadasDeHoje,
  visitasPorUnidade,
  encomendasPorUnidade,
  encomendasPendentes,
}: DashboardResponseDTO) {
  const { visitantes, entregadores, total } = somarEntradas(entradasPorDia);
  const incluiHoje = entradasPorDia.at(-1)?.dia === AGORA_FICTICIO.slice(0, 10);
  const paradas = encomendasPendentes.filter(({ diasParada }) => diasParada >= DIAS_PARA_DESTACAR_ENCOMENDA).length;

  return (
    <>
      <NumerosDaPortaria
        numeros={[
          {
            rotulo: 'Entradas no período',
            valor: formatarNumero(total),
            detalhe: `${formatarNumero(visitantes)} visitantes e ${formatarNumero(entregadores)} entregadores`,
          },
          {
            rotulo: 'Entradas hoje',
            valor: formatarNumero(entradasDeHoje),
            detalhe: `Até ${formatarHora(AGORA_FICTICIO)}`,
          },
          {
            rotulo: 'Encomendas pendentes',
            valor: formatarNumero(encomendasPendentes.length),
            detalhe: `${paradas || 'Nenhuma'} há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais`,
          },
          {
            rotulo: 'Entradas negadas',
            valor: formatarNumero(entradasNegadas),
            detalhe: incluiHoje ? descreverNegadasDeHoje(negadasDeHoje) : 'No período escolhido',
          },
        ]}
      />
      <GraficoDeEntradas dias={entradasPorDia} />
      <div className={styles.cartoes}>
        <RankingDeUnidades
          titulo="Mais visitas por unidade"
          medida="Entradas"
          unidades={visitasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          vazio={{ titulo: 'Nenhuma entrada no período', texto: 'Escolha um período maior.' }}
        />
        <RankingDeUnidades
          titulo="Mais encomendas por unidade"
          medida="Recebidas"
          unidades={encomendasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          vazio={{ titulo: 'Nenhuma encomenda no período', texto: 'Escolha um período maior.' }}
        />
        <EncomendasMaisAntigas encomendas={encomendasPendentes} />
      </div>
    </>
  );
}
