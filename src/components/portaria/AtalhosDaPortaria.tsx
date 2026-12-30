import type { LucideIcon } from 'lucide-react';
import { Bike, PackageCheck, PackagePlus, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useResumo } from '@/providers/ProvedorResumo';
import { caminhoDasEncomendas, caminhoDoRegistro } from '@/routes/caminhos';
import styles from './AtalhosDaPortaria.module.css';

interface Atalho {
  titulo: string;
  detalhe: string;
  icone: LucideIcon;
  destino: string;
}

export function AtalhosDaPortaria() {
  const paraRetirar = useResumo()?.encomendasPendentes;

  const atalhos: Atalho[] = [
    {
      titulo: 'Visitante chegou',
      detalhe: 'Vai entrar no condomínio',
      icone: UserPlus,
      destino: caminhoDoRegistro('VISITANTE'),
    },
    {
      titulo: 'Entregador vai entrar',
      detalhe: 'Leva até a porta',
      icone: Bike,
      destino: caminhoDoRegistro('ENTREGADOR'),
    },
    {
      titulo: 'Encomenda chegou',
      detalhe: 'Fica guardada na portaria',
      icone: PackagePlus,
      destino: caminhoDasEncomendas('chegada'),
    },
    {
      titulo: 'Morador veio buscar',
      detalhe: paraRetirar ? `${paraRetirar} para retirar` : 'Entregar uma encomenda',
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
