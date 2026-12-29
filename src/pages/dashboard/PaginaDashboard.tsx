import { useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EncomendasMaisAntigas } from '@/components/indicadores/EncomendasMaisAntigas';
import { EscolhaDePeriodo } from '@/components/indicadores/EscolhaDePeriodo';
import { GraficoDeEntradas } from '@/components/indicadores/GraficoDeEntradas';
import { NumerosDaPortaria } from '@/components/indicadores/NumerosDaPortaria';
import { RankingDeUnidades } from '@/components/indicadores/RankingDeUnidades';
import { AvisoDaLista, ListaCarregando } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { useDados } from '@/hooks/useDados';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useUsuario } from '@/providers/ProvedorSessao';
import { DIAS_PARA_DESTACAR_ENCOMENDA } from '@/regras/encomendas';
import {
  descreverNegadasDeHoje,
  descreverPeriodo,
  escreverPeriodo,
  lerPeriodo,
  somarEntradas,
} from '@/regras/movimentoNoPeriodo';
import { buscarDashboard } from '@/services/dashboardService';
import type { DashboardResponseDTO } from '@/types/dto/dashboard';
import { formatarHora } from '@/utils/datas';
import { formatarNumero } from '@/utils/formatarNumero';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaDashboard.module.css';

const UNIDADES_VISIVEIS = 5;

export function PaginaDashboard() {
  useTituloDaAba('Dashboard');
  const usuario = useUsuario();
  const [parametros, setParametros] = useSearchParams();
  const periodo = useMemo(() => lerPeriodo(parametros, AGORA_FICTICIO), [parametros]);
  const buscar = useCallback(() => buscarDashboard(periodo, usuario), [periodo, usuario]);
  const { dados, falhou, tentarDeNovo } = useDados(buscar);

  const anteriores = useRef<DashboardResponseDTO | null>(null);
  if (dados) anteriores.current = dados;
  const visiveis = dados ?? (falhou ? null : anteriores.current);

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>Dashboard</h1>
          <p aria-live="polite">Movimento da portaria {descreverPeriodo(periodo, AGORA_FICTICIO)}</p>
        </div>
        <EscolhaDePeriodo
          periodo={periodo}
          agora={AGORA_FICTICIO}
          aoMudar={(novo) => setParametros(escreverPeriodo(novo, AGORA_FICTICIO))}
        />
      </header>
      {visiveis ? (
        <div className={juntarClasses(styles.conteudo, !dados && styles.atualizando)} aria-busy={!dados}>
          <Indicadores {...visiveis} />
        </div>
      ) : (
        <section className={styles.semDados}>
          {falhou ? (
            <AvisoDaLista
              titulo="Não foi possível carregar o Dashboard"
              texto="Confira a conexão e tente de novo."
              acao={
                <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                  Tentar de novo
                </Botao>
              }
            />
          ) : (
            <ListaCarregando linhas={8} />
          )}
        </section>
      )}
    </div>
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
