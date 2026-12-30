import { PackageCheck, PackagePlus } from 'lucide-react';

export type PainelAberto = 'ENTREGA' | 'CHEGADA';

export const BUSCA_DAS_ENCOMENDAS = 'Unidade, nome ou transportadora';

export const PAINEIS = [
  { valor: 'ENTREGA' as const, rotulo: 'Entregar', icone: PackageCheck },
  { valor: 'CHEGADA' as const, rotulo: 'Chegou encomenda', icone: PackagePlus },
];
