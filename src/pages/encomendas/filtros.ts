import { CalendarCheck, CalendarDays, CalendarMinus, Clock, List } from 'lucide-react';
import tons from '@/components/encomendas/Tons.module.css';
import type { OpcaoDeFiltro } from '@/components/ui/TrilhoDeFiltros';
import { TITULOS_DA_ESPERA } from '@/regras/encomendas';
import type { FiltroDePendentes, FiltroDeRetiradas } from '@/regras/encomendas';

export const BUSCA_DAS_ENCOMENDAS = 'Procurar por unidade, nome ou loja';

export const FILTROS_DE_PENDENTES: OpcaoDeFiltro<FiltroDePendentes>[] = [
  { valor: 'TODAS', rotulo: 'Todas', icone: List },
  { valor: 'PARADAS', rotulo: TITULOS_DA_ESPERA.PARADAS, icone: Clock, tom: tons.parada },
  { valor: 'ULTIMOS_DIAS', rotulo: TITULOS_DA_ESPERA.ULTIMOS_DIAS, icone: CalendarDays, tom: tons.recente },
  { valor: 'HOJE', rotulo: TITULOS_DA_ESPERA.HOJE, icone: CalendarCheck, tom: tons.hoje },
];

export const FILTROS_DE_RETIRADAS: OpcaoDeFiltro<FiltroDeRetiradas>[] = [
  { valor: 'TODAS', rotulo: 'Todas', icone: List },
  { valor: 'HOJE', rotulo: 'Hoje', icone: CalendarCheck, tom: tons.entregue },
  { valor: 'ONTEM', rotulo: 'Ontem', icone: CalendarMinus, tom: tons.entregue },
  { valor: 'ANTERIORES', rotulo: 'Dias anteriores', icone: CalendarDays, tom: tons.entregue },
];
