import type { LucideIcon } from 'lucide-react';
import { Bike, PackageCheck, PackagePlus, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useResumo } from '@/providers/ProvedorResumo';
import { DIAS_PARA_DESTACAR_ENCOMENDA } from '@/regras/encomendas';
import { caminhoDasEncomendas, caminhoDoRegistro } from '@/routes/caminhos';
import styles from './AtalhosDaPortaria.module.css';

interface Atalho {
  titulo: string;
  detalhe: string;
  icone: LucideIcon;
  destino: string;
}

export function AtalhosDaPortaria() {
  const resumo = useResumo();
  const pendentes = resumo?.encomendasPendentes;
  const paradas = resumo?.encomendasParadas.length;

  const atalhos: Atalho[] = [
    {
      titulo: 'Registrar visitante',
      detalhe: 'Nome e unidade',
      icone: UserPlus,
      destino: caminhoDoRegistro('VISITANTE'),
    },
    {
      titulo: 'Registrar entregador',
      detalhe: 'Empresa ou aplicativo',
      icone: Bike,
      destino: caminhoDoRegistro('ENTREGADOR'),
    },
    {
      titulo: 'Chegou encomenda',
      detalhe: pendentes ? `${pendentes} ${pendentes === 1 ? 'pendente' : 'pendentes'}` : 'Registrar chegada',
      icone: PackagePlus,
      destino: caminhoDasEncomendas('chegada'),
    },
    {
      titulo: 'Entregar encomenda',
      detalhe: paradas ? `${paradas} há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais` : 'Registrar retirada',
      icone: PackageCheck,
      destino: caminhoDasEncomendas('entrega'),
    },
  ];

  return (
    <nav className={styles.atalhos} aria-label="Atalhos da portaria">
      {atalhos.map(({ titulo, detalhe, icone: Icone, destino }) => (
        <Link key={titulo} to={destino} className={styles.atalho}>
          <Icone className={styles.icone} size={32} strokeWidth={2} aria-hidden="true" />
          <span className={styles.texto}>
            <span className={styles.titulo}>{titulo}</span>
            <span className={styles.detalhe}>{detalhe}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
