import { Osso } from '@/components/ui/Esqueleto';
import type { NumerosDoTurnoResponseDTO } from '@/types/dto/passagemDeTurno';
import styles from './Passagem.module.css';

const ROTULOS_CARREGANDO = [72, 124, 172, 178];

export function NumerosDoTurno({
  entradas,
  entradasNegadas,
  encomendasQueChegaram,
  encomendasRetiradas,
}: NumerosDoTurnoResponseDTO) {
  const numeros = [
    { total: entradas, rotulo: entradas === 1 ? 'entrada' : 'entradas' },
    { total: entradasNegadas, rotulo: entradasNegadas === 1 ? 'pessoa barrada' : 'pessoas barradas' },
    { total: encomendasQueChegaram, rotulo: encomendasQueChegaram === 1 ? 'encomenda chegou' : 'encomendas chegaram' },
    { total: encomendasRetiradas, rotulo: encomendasRetiradas === 1 ? 'encomenda retirada' : 'encomendas retiradas' },
  ];

  return (
    <ul className={styles.numeros} aria-label="Números do turno">
      {numeros.map(({ total, rotulo }) => (
        <li key={rotulo}>
          <strong>{total}</strong> <span>{rotulo}</span>
        </li>
      ))}
    </ul>
  );
}

export function NumerosDoTurnoCarregando() {
  return (
    <ul className={styles.numeros}>
      {ROTULOS_CARREGANDO.map((largura) => (
        <li key={largura}>
          <strong>
            <Osso largura="1.1ch" />
          </strong>
          <Osso largura={largura} />
        </li>
      ))}
    </ul>
  );
}
