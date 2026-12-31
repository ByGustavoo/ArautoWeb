import tons from '@/components/encomendas/Tons.module.css';
import type { OpcaoDeFiltro } from '@/components/ui/FichasDeFiltro';
import { TITULOS_DA_ESPERA } from '@/regras/encomendas';
import type { FiltroDePendentes, FiltroDeRetiradas } from '@/regras/encomendas';

export const BUSCA_DAS_ENCOMENDAS = 'Procurar por unidade, nome ou loja';

export const FILTROS_DE_PENDENTES: OpcaoDeFiltro<FiltroDePendentes>[] = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'PARADAS', rotulo: TITULOS_DA_ESPERA.PARADAS, tom: tons.parada },
  { valor: 'ULTIMOS_DIAS', rotulo: TITULOS_DA_ESPERA.ULTIMOS_DIAS, tom: tons.recente },
  { valor: 'HOJE', rotulo: TITULOS_DA_ESPERA.HOJE, tom: tons.hoje },
];

export const FILTROS_DE_RETIRADAS: OpcaoDeFiltro<FiltroDeRetiradas>[] = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'HOJE', rotulo: 'Hoje' },
  { valor: 'ONTEM', rotulo: 'Ontem' },
  { valor: 'ANTERIORES', rotulo: 'Dias anteriores' },
];
