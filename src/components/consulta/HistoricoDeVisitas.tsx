import { CalendarX2 } from 'lucide-react';
import { Cartao } from '@/components/ui/Cartao';
import { Osso } from '@/components/ui/Esqueleto';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { PessoaConsultadaResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import { formatarDiaDaVisita, formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import styles from './HistoricoDeVisitas.module.css';

const VISITAS_DA_UNIDADE = 10;
const LINHAS_CARREGANDO = 8;

function contarVisitas(visitas: VisitaResponseDTO[]): string {
  const negadas = visitas.filter(({ negada }) => negada).length;
  const feitas = visitas.length - negadas;
  const partes = [
    feitas > 0 ? `${feitas} ${feitas === 1 ? 'visita' : 'visitas'}` : null,
    negadas > 0 ? `${negadas} ${negadas === 1 ? 'entrada negada' : 'entradas negadas'}` : null,
  ];
  return partes.filter(Boolean).join(' e ') || 'Nenhuma visita';
}

function descreverVisita({ negada, tipo, morador }: VisitaResponseDTO): string {
  if (negada) return 'Entrada negada';
  if (!morador) return tipo === 'ENTREGADOR' ? 'Entrega' : 'Visita';
  return tipo === 'ENTREGADOR' ? `Entrega para ${morador}` : `Visitou ${morador}`;
}

export function HistoricoDeVisitas({ pessoa, className }: { pessoa: PessoaConsultadaResponseDTO; className?: string }) {
  const { destino, tipo, visitas } = pessoa;
  const moradia = tipo === 'MORADOR' ? destino : null;

  return (
    <Cartao
      className={className}
      titulo={moradia ? `Últimas visitas à ${formatarUnidade(moradia.unidade)}` : 'Histórico de visitas'}
      complemento={moradia ? null : contarVisitas(visitas)}
    >
      {visitas.length === 0 ? (
        <div className={styles.vazio}>
          <CalendarX2 size={28} strokeWidth={2} aria-hidden="true" />
          <strong>Nenhuma visita registrada</strong>
          <span>A primeira entrada vai aparecer aqui.</span>
        </div>
      ) : (
        <ul className={styles.lista} tabIndex={0} aria-label="Visitas">
          {(moradia ? visitas.slice(0, VISITAS_DA_UNIDADE) : visitas).map((visita) => (
            <li key={visita.id} className={styles.linha}>
              <time className={styles.quando} dateTime={visita.dataHora}>
                <strong>{formatarDiaDaVisita(visita.dataHora, AGORA_FICTICIO)}</strong>
                <span>{formatarHora(visita.dataHora)}</span>
              </time>
              <div className={styles.oQue}>
                <strong className={juntarClasses(visita.negada && styles.negada)}>
                  {moradia ? [visita.nome, visita.empresa].filter(Boolean).join(', ') : descreverVisita(visita)}
                </strong>
                <span>{moradia && visita.negada ? 'Entrada negada' : `Porteiro: ${visita.porteiro}`}</span>
              </div>
              {visita.unidade && !moradia ? <span className={styles.unidade}>{formatarUnidade(visita.unidade)}</span> : null}
            </li>
          ))}
        </ul>
      )}
    </Cartao>
  );
}

export function HistoricoCarregando({ className }: { className?: string }) {
  return (
    <Cartao className={className} titulo={<Osso largura={186} />}>
      <ul className={styles.lista}>
        {Array.from({ length: LINHAS_CARREGANDO }, (_, linha) => (
          <li key={linha} className={styles.linha}>
            <div className={styles.quando}>
              <strong>
                <Osso largura={variar(linha, 34, 70)} />
              </strong>
              <span>
                <Osso largura={34} />
              </span>
            </div>
            <div className={styles.oQue}>
              <strong>
                <Osso largura={variar(linha + 2, 92, 176)} />
              </strong>
              <span>
                <Osso largura={variar(linha, 118, 146)} />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Cartao>
  );
}
