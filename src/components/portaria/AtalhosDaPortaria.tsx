import type { LucideIcon } from 'lucide-react';
import { Bike, PackageCheck, PackagePlus, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { caminhoDasEncomendas, caminhoDoRegistro } from '@/routes/caminhos';
import styles from './AtalhosDaPortaria.module.css';

interface Atalho {
  titulo: string;
  icone: LucideIcon;
  destino: string;
}

const ATALHOS: Atalho[] = [
  { titulo: 'Visitante chegou', icone: UserPlus, destino: caminhoDoRegistro('VISITANTE') },
  { titulo: 'Entregador vai entrar', icone: Bike, destino: caminhoDoRegistro('ENTREGADOR') },
  { titulo: 'Encomenda chegou', icone: PackagePlus, destino: caminhoDasEncomendas('chegada') },
  { titulo: 'Morador veio buscar', icone: PackageCheck, destino: caminhoDasEncomendas('entrega') },
];

export function AtalhosDaPortaria() {
  return (
    <nav className={styles.atalhos} aria-label="Atalhos da portaria">
      {ATALHOS.map(({ titulo, icone: Icone, destino }) => (
        <Link key={titulo} to={destino} className={styles.atalho}>
          <Icone className={styles.icone} size={46} strokeWidth={2} aria-hidden="true" />
          {titulo}
        </Link>
      ))}
    </nav>
  );
}
