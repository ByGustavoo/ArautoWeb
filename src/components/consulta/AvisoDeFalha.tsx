import { useEffect, useRef } from 'react';
import { CircleX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Aviso } from '@/components/ui/Aviso';
import type { FalhaNoRegistro } from '@/hooks/useRegistroNaPortaria';
import { caminhoDaConsulta } from '@/routes/caminhos';
import styles from './Cracha.module.css';

export function AvisoDeFalha({ falha }: { falha: FalhaNoRegistro | null }) {
  const aviso = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (falha) aviso.current?.scrollIntoView({ block: 'nearest' });
  }, [falha]);

  if (!falha) return null;
  if (falha.tipo === 'CONEXAO') {
    return (
      <Aviso ref={aviso} tom="negativo" icone={CircleX} titulo="Não foi possível registrar" role="alert">
        <p>Nada foi salvo. Tente de novo.</p>
      </Aviso>
    );
  }

  const { placa, motivo } = falha.bloqueio;
  return (
    <Aviso ref={aviso} tom="negativo" icone={CircleX} titulo="Não abra o portão" role="alert">
      <p>
        A placa <b>{placa}</b> está bloqueada: {motivo}.
      </p>
      {placa ? (
        <Link className={styles.bloqueio} to={caminhoDaConsulta(placa)}>
          Ver o bloqueio
        </Link>
      ) : null}
    </Aviso>
  );
}
