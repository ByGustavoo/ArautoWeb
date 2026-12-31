import { Undo2 } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { CaixaDeMarcar } from '@/components/ui/CaixaDeMarcar';
import { Osso } from '@/components/ui/Esqueleto';
import { AUTOR_DO_SISTEMA, ROTULO_DA_CATEGORIA } from '@/constants/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { RecadoResolvidoResponseDTO } from '@/types/dto/passagemDeTurno';
import type { RecadoResponseDTO } from '@/types/dto/portaria';
import { formatarMomento } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import styles from './Passagem.module.css';

export type RecadoDaLista = RecadoResponseDTO | RecadoResolvidoResponseDTO;

export const idDaCaixa = (idRecado: number) => `recado-${idRecado}`;

export const estaResolvido = (recado: RecadoDaLista): recado is RecadoResolvidoResponseDTO => 'resolucao' in recado;

const RECADOS_CARREGANDO = 3;

interface ListaDeRecadosProps {
  rotulo: string;
  recados: RecadoDaLista[];
  mudando: number[];
  resolvidosAgora: number[];
  compacta?: boolean;
  aoAlternar: (recado: RecadoDaLista) => void;
}

export function ListaDeRecados({
  rotulo,
  recados,
  mudando,
  resolvidosAgora,
  compacta = false,
  aoAlternar,
}: ListaDeRecadosProps) {
  return (
    <ul className={juntarClasses(styles.recados, compacta && styles.compacta)} aria-label={rotulo}>
      {recados.map((recado) => {
        const { id, texto, categoria, autor, dataHora } = recado;
        const resolvido = estaResolvido(recado);
        const agora = resolvido && resolvidosAgora.includes(id);
        return (
          <li key={id} className={juntarClasses(resolvido && styles.resolvido)}>
            <CaixaDeMarcar
              id={idDaCaixa(id)}
              rotulo={`Resolvido: ${texto}`}
              marcada={mudando.includes(id) ? !resolvido : resolvido}
              aoMudar={() => aoAlternar(recado)}
            />
            <div className={styles.recado}>
              <p className={styles.texto}>{texto}</p>
              <p className={styles.detalhe}>
                {agora ? (
                  'Resolvido por você, agora'
                ) : (
                  <>
                    <span className={styles.categoria}>{ROTULO_DA_CATEGORIA[categoria]}</span>
                    {resolvido
                      ? `Resolvido por ${recado.resolucao.por}, ${formatarMomento(recado.resolucao.em, AGORA_FICTICIO)}`
                      : `${autor ?? AUTOR_DO_SISTEMA}, ${formatarMomento(dataHora, AGORA_FICTICIO)}`}
                  </>
                )}
              </p>
            </div>
            {agora ? (
              <Botao
                variante="secondary"
                icone={Undo2}
                className={styles.desfazer}
                aria-label={`Desfazer: ${texto}`}
                onClick={() => aoAlternar(recado)}
              >
                Desfazer
              </Botao>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function RecadosCarregando() {
  return (
    <ul className={styles.recados}>
      {Array.from({ length: RECADOS_CARREGANDO }, (_, linha) => (
        <li key={linha}>
          <Osso largura={26} altura={26} />
          <div className={styles.recado}>
            <p className={styles.texto}>
              <Osso largura={`${variar(linha, 66, 88)}%`} />
            </p>
            <p className={styles.detalhe}>
              <Osso largura={82} altura={22} />
              <Osso largura={variar(linha, 164, 196)} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
