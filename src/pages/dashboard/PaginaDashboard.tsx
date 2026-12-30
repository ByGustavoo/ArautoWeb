import {
  CurvaDoPeriodo,
  LinhaDasNegadas,
  QuadradosDasPendentes,
  TrilhoDeHoje,
} from '@/components/indicadores/DesenhosDosNumeros';
import { EncomendasCarregando, EncomendasMaisAntigas } from '@/components/indicadores/EncomendasMaisAntigas';
import { GraficoCarregando, GraficoDeEntradas } from '@/components/indicadores/GraficoDeEntradas';
import { NumerosCarregando, NumerosDaPortaria } from '@/components/indicadores/NumerosDaPortaria';
import { RankingCarregando, RankingDeUnidades } from '@/components/indicadores/RankingDeUnidades';
import { TelaDoPeriodo } from '@/components/indicadores/TelaDoPeriodo';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { contarParadas, resumirHoje, resumirNegadas, resumirPendentes, resumirPeriodo } from '@/regras/indicadores';
import { descreverPeriodo, escreverPeriodo } from '@/regras/movimentoNoPeriodo';
import { caminhoDasNegadas, caminhos } from '@/routes/caminhos';
import { buscarDashboard } from '@/services/dashboardService';
import type { DashboardResponseDTO } from '@/types/dto/dashboard';
import styles from './PaginaDashboard.module.css';

const VISITAS = { titulo: 'Mais visitas por unidade', medida: 'Entradas' };
const ENCOMENDAS = { titulo: 'Mais encomendas por unidade', medida: 'Recebidas' };
const UNIDADES_VISIVEIS = 5;
const HOJE = AGORA_FICTICIO.slice(0, 10);

export function PaginaDashboard() {
  return (
    <TelaDoPeriodo
      titulo="Dashboard"
      tituloDaFalha="Não foi possível carregar o Dashboard"
      descrever={(periodo) => `Movimento da portaria ${descreverPeriodo(periodo, AGORA_FICTICIO)}`}
      buscar={buscarDashboard}
      esqueleto={(dias) => <IndicadoresCarregando dias={dias} />}
    >
      {(dados) => <Indicadores {...dados} />}
    </TelaDoPeriodo>
  );
}

function IndicadoresCarregando({ dias }: { dias: number }) {
  return (
    <>
      <NumerosCarregando />
      <div className={styles.grafico}>
        <GraficoCarregando dias={dias} comResumo={dias > 2} />
      </div>
      <div className={styles.cartoes}>
        <RankingCarregando {...VISITAS} linhas={UNIDADES_VISIVEIS} comTitular />
        <RankingCarregando {...ENCOMENDAS} linhas={UNIDADES_VISIVEIS} comTitular />
        <EncomendasCarregando />
      </div>
    </>
  );
}

function Indicadores(dados: DashboardResponseDTO) {
  const { entradasPorDia, entradasDeHoje, normalAteEstaHora, negadasEm, encomendasPendentes } = dados;
  const inicio = entradasPorDia[0]?.dia ?? HOJE;
  const fim = entradasPorDia.at(-1)?.dia ?? HOJE;

  return (
    <>
      <NumerosDaPortaria
        numeros={{
          periodo: {
            ...resumirPeriodo(dados, AGORA_FICTICIO),
            destino: `${caminhos.relatorios}?${new URLSearchParams(escreverPeriodo({ inicio, fim }, AGORA_FICTICIO))}`,
            desenho: <CurvaDoPeriodo dias={entradasPorDia} hoje={HOJE} />,
          },
          hoje: {
            ...resumirHoje(dados),
            destino: caminhos.entradas,
            desenho: <TrilhoDeHoje atual={entradasDeHoje} normal={normalAteEstaHora} />,
          },
          pendentes: {
            ...resumirPendentes(encomendasPendentes),
            destino: caminhos.encomendas,
            desenho: (
              <QuadradosDasPendentes paradas={contarParadas(encomendasPendentes)} total={encomendasPendentes.length} />
            ),
          },
          negadas: {
            ...resumirNegadas(dados, AGORA_FICTICIO),
            destino: caminhoDasNegadas((negadasEm[0] ?? fim).slice(0, 10)),
            desenho: <LinhaDasNegadas negadasEm={negadasEm} periodo={{ inicio, fim }} hoje={HOJE} />,
          },
        }}
      />
      <div className={styles.grafico}>
        <GraficoDeEntradas dias={entradasPorDia} hoje={HOJE} />
      </div>
      <div className={styles.cartoes}>
        <RankingDeUnidades
          {...VISITAS}
          unidades={dados.visitasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          comTitular
          vazio={{ titulo: 'Nenhuma entrada no período', texto: 'Escolha um período maior.' }}
        />
        <RankingDeUnidades
          {...ENCOMENDAS}
          unidades={dados.encomendasPorUnidade.slice(0, UNIDADES_VISIVEIS)}
          comTitular
          vazio={{ titulo: 'Nenhuma encomenda no período', texto: 'Escolha um período maior.' }}
        />
        <EncomendasMaisAntigas encomendas={encomendasPendentes} />
      </div>
    </>
  );
}
