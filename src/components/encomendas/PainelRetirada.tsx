import type { ReactNode } from 'react';
import { CalendarCheck, Check, Clock, PackageCheck, ShieldCheck, UserRoundCheck } from 'lucide-react';
import { CamposDoDetalhe } from '@/components/ui/CamposDoDetalhe';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverEncomenda, descreverPermanencia, descreverQuemRetirou } from '@/regras/encomendas';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import { comMaiuscula } from '@/utils/comMaiuscula';
import { escreverMomento } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { Etiqueta } from './Etiqueta';
import { iconeDaEncomenda } from './icones';

interface PainelRetiradaProps {
  retirada: RetiradaResponseDTO;
  moradores: MoradorResponseDTO[];
  ultima?: boolean;
  confirmacao?: ReactNode;
}

export function PainelRetirada({ retirada, moradores, ultima = false, confirmacao }: PainelRetiradaProps) {
  const { unidade, ramal, destinatario, descricao, volumes, chegada, recebidaPor, retiradaPor, retiradaEm } = retirada;

  return (
    <>
      <Etiqueta
        tom="entregue"
        icone={PackageCheck}
        titulo={formatarUnidade(unidade)}
        iconeDoAviso={Check}
        aviso={`${ultima ? 'Última retirada:' : 'Retirada'} ${escreverMomento(retiradaEm, AGORA_FICTICIO)}`}
        pessoa={{ nome: destinatario, ramal }}
      />
      {confirmacao}
      <CamposDoDetalhe
        campos={[
          { icone: iconeDaEncomenda(descricao), rotulo: 'O que é', valor: descreverEncomenda(retirada) },
          { icone: Clock, rotulo: 'Tempo na portaria', valor: descreverPermanencia(retirada.diasParada) },
          {
            icone: UserRoundCheck,
            rotulo: 'Quem retirou',
            valor: retiradaPor,
            complemento: descreverQuemRetirou(retirada, moradores),
          },
          { icone: ShieldCheck, rotulo: 'Porteiro que entregou', valor: retirada.entreguePor },
          {
            icone: CalendarCheck,
            rotulo: volumes === 1 ? 'Chegou' : 'Chegaram',
            valor: comMaiuscula(escreverMomento(chegada, AGORA_FICTICIO)),
          },
          { icone: ShieldCheck, rotulo: 'Porteiro que recebeu', valor: recebidaPor },
        ]}
      />
    </>
  );
}
