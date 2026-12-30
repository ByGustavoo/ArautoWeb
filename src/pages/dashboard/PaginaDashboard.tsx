import { BarrasDosDias, DuasBarras, ParteDoTotal } from '@/components/indicadores/DesenhosDosNumeros';
import { EncomendasMaisAntigas } from '@/components/indicadores/EncomendasMaisAntigas';
import { GraficoDeEntradas } from '@/components/indicadores/GraficoDeEntradas';
import { NumerosDaPortaria } from '@/components/indicadores/NumerosDaPortaria';
import { RankingDeUnidades } from '@/components/indicadores/RankingDeUnidades';
import { TelaDoPeriodo } from '@/components/indicadores/TelaDoPeriodo';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { contarParadas, resumirHoje, resumirNegadas, resumirPendentes, resumirPeriodo } from '@/regras/indicadores';
import { descreverPeriodo, escreverPeriodo } from '@/regras/movimentoNoPeriodo';
import { caminhoDasNegadas, caminhos } from '@/routes/caminhos';
import { buscarDashboard } from '@/services/dashboardService';
import type { DashboardResponseDTO } from '@/types/dto/dashboard';
import styles from './PaginaDashboard.module.css';

const UNIDADES_VISIVEIS = 5;
const HOJE = AGORA_FICTICIO.slice(0, 10);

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

function Indicadores(dados: DashboardResponseDTO) {
  const { entradasPorDia, periodoAnterior, ultimaNegadaEm, encomendasPendentes } = dados;
  const negadas = resumirNegadas(dados, AGORA_FICTICIO);
  const inicio = entradasPorDia[0]?.dia ?? HOJE;
  const fim = entradasPorDia.at(-1)?.dia ?? HOJE;

  return (
    <>
      <NumerosDaPortaria
        numeros={[
          {
            ...resumirPeriodo(dados),
            destino: `${caminhos.relatorios}?${new URLSearchParams(escreverPeriodo({ inicio, fim }, AGORA_FICTICIO))}`,
            desenho: (
              <BarrasDosDias totais={entradasPorDia.map(({ visitantes, entregadores }) => visitantes + entregadores)} />
            ),
          },
          {
            ...resumirHoje(dados, AGORA_FICTICIO),
            destino: caminhos.entradas,
            desenho: <DuasBarras atual={dados.entradasDeHoje} referencia={dados.normalAteEstaHora} tom="movimento" />,
          },
          {
            ...resumirPendentes(encomendasPendentes),
            destino: caminhos.encomendas,
            desenho: <ParteDoTotal parte={contarParadas(encomendasPendentes)} total={encomendasPendentes.length} />,
          },
          {
            ...negadas,
            destino: caminhoDasNegadas((ultimaNegadaEm ?? fim).slice(0, 10)),
            desenho: periodoAnterior ? (
              <DuasBarras
                atual={dados.entradasNegadas}
                referencia={periodoAnterior.negadas}
                tom={negadas.selo?.tom ?? 'neutro'}
              />
            ) : null,
          },
        ]}
      />
      <div className={styles.grafico}>
        <GraficoDeEntradas dias={entradasPorDia} hoje={HOJE} />
      </div>
      <div className={styles.cartoes}>
        <RankingDeUnidades
          titulo="Mais visitas por unidade"
          medida="Entradas"
          unidades={dados.visitasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          comTitular
          vazio={{ titulo: 'Nenhuma entrada no período', texto: 'Escolha um período maior.' }}
        />
        <RankingDeUnidades
          titulo="Mais encomendas por unidade"
          medida="Recebidas"
          unidades={dados.encomendasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          comTitular
          vazio={{ titulo: 'Nenhuma encomenda no período', texto: 'Escolha um período maior.' }}
        />
        <EncomendasMaisAntigas encomendas={encomendasPendentes} />
      </div>
    </>
  );
}
