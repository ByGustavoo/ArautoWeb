import { Undo2 } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { CaixaDeMarcar } from '@/components/ui/CaixaDeMarcar';
import { ROTULO_DA_CATEGORIA } from '@/constants/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { RecadoResolvidoResponseDTO } from '@/types/dto/passagemDeTurno';
import type { RecadoResponseDTO } from '@/types/dto/portaria';
import { formatarMomento } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Passagem.module.css';

export type RecadoDaLista = RecadoResponseDTO | RecadoResolvidoResponseDTO;

export const idDaCaixa = (idRecado: number) => `recado-${idRecado}`;

export const estaResolvido = (recado: RecadoDaLista): recado is RecadoResolvidoResponseDTO => 'resolucao' in recado;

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
                      : `${autor}, ${formatarMomento(dataHora, AGORA_FICTICIO)}`}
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
