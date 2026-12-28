import { forwardRef } from 'react';
import { PlacaDesenhada } from '@/components/comum/Placa';
import { STATUS_DA_CONSULTA } from '@/constants/statusConsulta';
import type { PessoaConsultadaResponseDTO, UnidadeResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { AcaoAutorizado } from './AcaoAutorizado';
import { AcaoBloqueado } from './AcaoBloqueado';
import { AcaoConhecido } from './AcaoConhecido';
import { AcaoMorador } from './AcaoMorador';
import { AcaoNovo } from './AcaoNovo';
import { RegistroConcluido } from './RegistroConcluido';
import styles from './Cracha.module.css';

interface CrachaProps {
  pessoa: PessoaConsultadaResponseDTO;
  bloqueadaComMesmoNome: boolean;
  unidades: UnidadeResponseDTO[];
  registro: VisitaResponseDTO | null;
  aoRegistrar: (visita: VisitaResponseDTO) => void;
}

function descreverStatus({ status, destino, visitas }: PessoaConsultadaResponseDTO): string {
  const unidade = destino ? formatarUnidade(destino.unidade) : '';
  switch (status) {
    case 'AUTORIZADO':
      return `Pode entrar. Vai para a ${unidade}.`;
    case 'BLOQUEADO':
      return 'Não pode entrar em nenhuma unidade.';
    case 'CONHECIDO': {
      const total = visitas.filter(({ negada }) => !negada).length;
      if (total === 0) return 'Já tentou entrar antes e hoje não tem autorização.';
      return `Já veio ${total} ${total === 1 ? 'vez' : 'vezes'}, mas hoje não tem autorização.`;
    }
    case 'MORADOR':
      return `Mora na ${unidade}. Não precisa registrar a entrada.`;
    default:
      return 'Primeira vez no condomínio.';
  }
}

function descreverPapel({ status, tipo, empresa, documento, nome, destino }: PessoaConsultadaResponseDTO): string {
  if (tipo === 'MORADOR') {
    const ehTitular = destino?.moradores.some((morador) => morador.titular && morador.nome === nome);
    return ehTitular ? 'Titular da unidade' : 'Morador da unidade';
  }
  const papel = tipo === 'ENTREGADOR' ? 'Entregador' : 'Visitante';
  if (status === 'NOVO' && !documento) return papel;
  return [papel, empresa, documento ?? 'sem documento'].filter(Boolean).join(', ');
}

export const Cracha = forwardRef<HTMLElement, CrachaProps>(function Cracha(
  { pessoa, bloqueadaComMesmoNome, unidades, registro, aoRegistrar },
  ref,
) {
  const { rotulo, icone: Icone } = STATUS_DA_CONSULTA[pessoa.status];
  const frase = descreverStatus(pessoa);
  const acao = { pessoa, aoRegistrar };

  return (
    <section ref={ref} className={juntarClasses(styles.cracha, styles[pessoa.status])} aria-label={`${pessoa.nome}: ${rotulo}`}>
      <div className={styles.faixa}>
        <Icone size={48} strokeWidth={2} aria-hidden="true" />
        <div>
          <p className={styles.status}>{rotulo}</p>
          <p className={styles.frase}>{frase}</p>
        </div>
      </div>
      <div className={styles.corpo}>
        <header className={styles.identificacao}>
          <div>
            <h1>{pessoa.nome}</h1>
            <p className={styles.papel}>{descreverPapel(pessoa)}</p>
          </div>
          {pessoa.placa ? <PlacaDesenhada>{pessoa.placa}</PlacaDesenhada> : null}
        </header>
        {registro ? (
          <RegistroConcluido registro={registro} />
        ) : pessoa.status === 'AUTORIZADO' ? (
          <AcaoAutorizado {...acao} />
        ) : pessoa.status === 'BLOQUEADO' ? (
          <AcaoBloqueado {...acao} />
        ) : pessoa.status === 'MORADOR' ? (
          <AcaoMorador pessoa={pessoa} />
        ) : pessoa.destino ? (
          <AcaoConhecido {...acao} />
        ) : (
          <AcaoNovo {...acao} unidades={unidades} bloqueadaComMesmoNome={bloqueadaComMesmoNome} />
        )}
      </div>
    </section>
  );
});
