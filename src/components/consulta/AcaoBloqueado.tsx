import { CircleX } from 'lucide-react';
import { Aviso } from '@/components/ui/Aviso';
import { useRegistroNaPortaria } from '@/hooks/useRegistroNaPortaria';
import type { BloqueioResponseDTO, PessoaConsultadaResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import { formatarDiaMes } from '@/utils/datas';
import { AvisoDeFalha } from './AvisoDeFalha';
import { EntradaNegada } from './EntradaNegada';
import { dadosDaPessoa } from './dadosDaPessoa';
import styles from './Cracha.module.css';

interface AcaoBloqueadoProps {
  pessoa: PessoaConsultadaResponseDTO;
  aoRegistrar: (visita: VisitaResponseDTO) => void;
}

function descreverAlvo({ nome, placa }: BloqueioResponseDTO): string {
  if (nome && placa) return 'A pessoa e a placa';
  return nome ? 'A pessoa' : 'A placa';
}

export function AcaoBloqueado({ pessoa, aoRegistrar }: AcaoBloqueadoProps) {
  const { enviando, falha, negar } = useRegistroNaPortaria(aoRegistrar);
  const { bloqueio } = pessoa;
  if (!bloqueio) return null;

  return (
    <div className={styles.acao}>
      <h2>O que fazer agora</h2>
      <Aviso tom="negativo" icone={CircleX} titulo="Não abra o portão">
        <p>
          Motivo do bloqueio: <b>{bloqueio.motivo}</b>.
        </p>
      </Aviso>
      <dl className={styles.dados}>
        <div>
          <dt>Bloqueado por</dt>
          <dd>
            {bloqueio.bloqueadoPor}, em {formatarDiaMes(bloqueio.data)}
          </dd>
        </div>
        <div>
          <dt>O que está bloqueado</dt>
          <dd>{descreverAlvo(bloqueio)}</dd>
        </div>
      </dl>
      <AvisoDeFalha falha={falha} />
      <EntradaNegada enviando={enviando} aoNegar={(motivo) => negar({ ...dadosDaPessoa(pessoa), motivo })} />
    </div>
  );
}
