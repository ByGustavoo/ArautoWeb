import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, CircleCheck, Undo2 } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { AUTOR_DO_SISTEMA } from '@/constants/recados';
import { useEnvio } from '@/hooks/useEnvio';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { useUsuario } from '@/providers/ProvedorSessao';
import { abrirFila, andarNaFila } from '@/regras/filaDeRecados';
import { reabrirRecado, resolverRecado } from '@/services/passagemDeTurnoService';
import type { RecadoResponseDTO } from '@/types/dto/portaria';
import { formatarMomento } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './RecadoDaPortaria.module.css';

const ESPERA_DO_ULTIMO_MS = 8000;

export function RecadoDaPortaria({ recados }: { recados: RecadoResponseDTO[] }) {
  const usuario = useUsuario();
  const { atualizar: atualizarResumo } = useEstadoDoResumo();
  const { enviando, falhou, enviar } = useEnvio();
  const [fila, setFila] = useState(() => abrirFila(recados));
  const quadro = useRef<HTMLElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  const { posicao, resolvido } = fila;
  const total = fila.recados.length;
  const recado = fila.recados[posicao];
  const resolveuOUltimo = resolvido && total === 1 && !enviando;

  useEffect(() => {
    if (!resolveuOUltimo) return;
    const espera = setTimeout(() => {
      if (quadro.current?.contains(document.activeElement)) titulo.current?.focus();
      setFila((atual) => andarNaFila(atual, 1));
    }, ESPERA_DO_ULTIMO_MS);
    return () => clearTimeout(espera);
  }, [resolveuOUltimo]);

  const alternar = (id: number) =>
    enviar(async () => {
      await (resolvido ? reabrirRecado(id, usuario) : resolverRecado(id, usuario));
      setFila((atual) => ({ ...atual, resolvido: !resolvido }));
      await atualizarResumo();
    });

  const andar = (passo: 1 | -1) => {
    if (!enviando) setFila((atual) => andarNaFila(atual, passo));
  };

  return (
    <section
      ref={quadro}
      className={juntarClasses(styles.quadro, recado && (resolvido ? styles.resolvido : styles.pendente))}
    >
      <header className={styles.topo}>
        <h2 ref={titulo} tabIndex={-1}>
          {recado ? 'Recado para você' : 'Recados para você'}
        </h2>
        {total > 1 ? (
          <div className={styles.passos}>
            <button type="button" onClick={() => andar(-1)} aria-label="Recado anterior">
              <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <span>
              <strong>{posicao + 1}</strong> de {total}
            </span>
            <button type="button" onClick={() => andar(1)} aria-label="Próximo recado">
              <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </header>

      <div aria-live="polite" aria-atomic="true">
        {recado ? (
          <>
            <p className={styles.estado}>
              {resolvido ? (
                <Check size={18} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <span className={styles.bolinha} aria-hidden="true" />
              )}
              {resolvido ? 'Resolvido por você, agora' : 'Falta resolver'}
            </p>
            <p className={styles.texto}>{recado.texto}</p>
          </>
        ) : (
          <div className={styles.vazio}>
            <CircleCheck size={34} strokeWidth={2} aria-hidden="true" />
            <p>
              <strong>Nenhum recado para resolver</strong>
              <span>Quando alguém deixar um recado, ele aparece aqui.</span>
            </p>
          </div>
        )}
      </div>

      {recado ? (
        <footer className={styles.rodape}>
          {falhou ? (
            <p className={styles.falha} role="alert">
              Não foi possível mudar o recado. Tente de novo.
            </p>
          ) : (
            <p className={styles.autor}>
              {recado.autor ?? AUTOR_DO_SISTEMA}, {formatarMomento(recado.dataHora, AGORA_FICTICIO)}
            </p>
          )}
          <Botao
            className={juntarClasses(styles.acao, resolvido && styles.desfazer)}
            variante={resolvido ? 'secondary' : 'primary'}
            icone={resolvido ? Undo2 : Check}
            carregando={enviando}
            onClick={() => alternar(recado.id)}
          >
            {resolvido ? 'Desfazer' : 'Marcar como resolvido'}
          </Botao>
        </footer>
      ) : null}
    </section>
  );
}

export function RecadoCarregando() {
  return (
    <Esqueleto anunciado className={styles.quadro}>
      <div className={styles.topo}>
        <h2>
          <Osso largura={180} />
        </h2>
      </div>
      <p className={styles.estado}>
        <Osso largura={120} />
      </p>
      <p className={styles.texto}>
        <Osso largura="94%" /> <Osso largura="42%" />
      </p>
      <div className={styles.rodape}>
        <p className={styles.autor}>
          <Osso largura={190} />
        </p>
        <Osso largura={212} altura={44} />
      </div>
    </Esqueleto>
  );
}
