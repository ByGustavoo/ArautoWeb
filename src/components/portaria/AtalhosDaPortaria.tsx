import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { caminhoDasEncomendas, caminhoDoRegistro } from '@/routes/caminhos';
import { CenaEncomenda } from './cenas/CenaEncomenda';
import { CenaEntregador } from './cenas/CenaEntregador';
import { CenaMorador } from './cenas/CenaMorador';
import { CenaVisitante } from './cenas/CenaVisitante';
import styles from './AtalhosDaPortaria.module.css';

interface Atalho {
  titulo: string;
  cena: ComponentType;
  destino: string;
}

const ATALHOS: Atalho[] = [
  { titulo: 'Visitante chegou', cena: CenaVisitante, destino: caminhoDoRegistro('VISITANTE') },
  { titulo: 'Entregador vai entrar', cena: CenaEntregador, destino: caminhoDoRegistro('ENTREGADOR') },
  { titulo: 'Encomenda chegou', cena: CenaEncomenda, destino: caminhoDasEncomendas('chegada') },
  { titulo: 'Morador veio buscar', cena: CenaMorador, destino: caminhoDasEncomendas('entrega') },
];

export function AtalhosDaPortaria() {
  return (
    <nav className={styles.atalhos} aria-label="Atalhos da portaria">
      {ATALHOS.map(({ titulo, cena: Cena, destino }) => (
        <Link key={titulo} to={destino} className={styles.atalho}>
          <span className={styles.palco} data-bloco>
            <Cena />
          </span>
          <span className={styles.titulo}>{titulo}</span>
        </Link>
      ))}
    </nav>
  );
}
