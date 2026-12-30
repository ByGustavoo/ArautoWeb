import { PackageCheck, PackagePlus } from 'lucide-react';

export type PainelAberto = 'ENTREGA' | 'CHEGADA';

export const BUSCA_DAS_ENCOMENDAS = 'Unidade, nome ou loja';

export const PAINEIS = [
  { valor: 'ENTREGA' as const, rotulo: 'Veio buscar', icone: PackageCheck },
  { valor: 'CHEGADA' as const, rotulo: 'Encomenda chegou', icone: PackagePlus },
];
