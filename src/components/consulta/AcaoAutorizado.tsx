import { useState } from 'react';
import { BadgeCheck, LogIn, Phone } from 'lucide-react';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { useRegistroNaPortaria } from '@/hooks/useRegistroNaPortaria';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { PessoaConsultadaResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import type { ValidadeAutorizacao } from '@/types/dto/portaria';
import { formatarData, formatarMomento } from '@/utils/datas';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { AcaoConhecido } from './AcaoConhecido';
import { AvisoDeFalha } from './AvisoDeFalha';
import { dadosDaPessoa } from './dadosDaPessoa';
import styles from './Cracha.module.css';

interface AcaoAutorizadoProps {
  pessoa: PessoaConsultadaResponseDTO;
  aoRegistrar: (visita: VisitaResponseDTO) => void;
}

function escreverValidade(validade: ValidadeAutorizacao): string {
  const texto = descreverValidade(validade, AGORA_FICTICIO);
  const comMaiuscula = texto.charAt(0).toUpperCase() + texto.slice(1);
  return validade.tipo === 'UM_DIA' ? `${comMaiuscula}, ${formatarData(validade.dia)}` : comMaiuscula;
}

export function AcaoAutorizado({ pessoa, aoRegistrar }: AcaoAutorizadoProps) {
  const [interfonando, setInterfonando] = useState(false);
  const { enviando, falha, registrar } = useRegistroNaPortaria(aoRegistrar);
  const { autorizacao, destino } = pessoa;
  if (interfonando || !autorizacao || !destino) return <AcaoConhecido pessoa={pessoa} aoRegistrar={aoRegistrar} />;

  const { quemPediu, validade, registradaPor, registradaEm } = autorizacao;
  const ehTitular = destino.moradores.some(({ nome, titular }) => titular && nome === quemPediu);
  const unidade = formatarUnidade(destino.unidade);

  return (
    <div className={styles.acao}>
      <h2>Pode liberar</h2>
      <Aviso tom="positivo" icone={BadgeCheck} titulo="Não precisa interfonar">
        <p>
          <b>{quemPediu}</b>, {ehTitular ? `titular da ${unidade}` : `da ${unidade}`}, já liberou a entrada para hoje.
        </p>
      </Aviso>
      <dl className={styles.dados}>
        <div>
          <dt>Validade</dt>
          <dd>{escreverValidade(validade)}</dd>
        </div>
        <div>
          <dt>Registrada por</dt>
          <dd>
            {registradaPor}, {formatarMomento(registradaEm, AGORA_FICTICIO)}
          </dd>
        </div>
      </dl>
      <AvisoDeFalha falha={falha} />
      <div className={styles.botoes}>
        <Botao
          tamanho="lg"
          icone={LogIn}
          carregando={enviando}
          onClick={() =>
            registrar({
              ...dadosDaPessoa(pessoa),
              unidade: destino.unidade,
              liberadoPor: quemPediu,
              idAutorizacao: autorizacao.id,
            })
          }
        >
          Registrar entrada
        </Botao>
        <Botao variante="secondary" tamanho="lg" icone={Phone} onClick={() => setInterfonando(true)}>
          Interfonar mesmo assim: {destino.ramal}
        </Botao>
      </div>
    </div>
  );
}
