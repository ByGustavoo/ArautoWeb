import type { NumerosDoTurnoResponseDTO } from '@/types/dto/passagemDeTurno';
import styles from './Passagem.module.css';

export function NumerosDoTurno({
  entradas,
  entradasNegadas,
  encomendasQueChegaram,
  encomendasRetiradas,
}: NumerosDoTurnoResponseDTO) {
  const numeros = [
    { total: entradas, rotulo: entradas === 1 ? 'entrada' : 'entradas' },
    { total: entradasNegadas, rotulo: entradasNegadas === 1 ? 'entrada negada' : 'entradas negadas' },
    { total: encomendasQueChegaram, rotulo: encomendasQueChegaram === 1 ? 'encomenda chegou' : 'encomendas chegaram' },
    { total: encomendasRetiradas, rotulo: encomendasRetiradas === 1 ? 'encomenda retirada' : 'encomendas retiradas' },
  ];

  return (
    <ul className={styles.numeros} aria-label="Números do turno">
      {numeros.map(({ total, rotulo }) => (
        <li key={rotulo}>
          <strong>{total}</strong> {rotulo}
        </li>
      ))}
    </ul>
  );
}
