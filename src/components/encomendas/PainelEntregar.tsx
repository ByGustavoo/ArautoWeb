import { useRef, useState } from 'react';
import { CalendarCheck, Clock, PackageCheck } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { CamposCarregando, CamposDoDetalhe } from '@/components/ui/CamposDoDetalhe';
import { Osso } from '@/components/ui/Esqueleto';
import { EscolhaDePessoa, PessoasCarregando } from '@/components/ui/EscolhaDePessoa';
import { useEnvio } from '@/hooks/useEnvio';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useSessao } from '@/providers/ProvedorSessao';
import {
  descreverEncomenda,
  descreverSituacaoNaPortaria,
  tomDaEspera,
  validarQuemRetirou,
} from '@/regras/encomendas';
import { NINGUEM_ESCOLHIDO, pessoaEscolhida } from '@/regras/escolhaDePessoa';
import { registrarRetirada } from '@/services/encomendasService';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { comMaiuscula } from '@/utils/comMaiuscula';
import { escreverMomento } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { Etiqueta, EtiquetaCarregando } from './Etiqueta';
import { iconeDaEncomenda } from './icones';
import styles from './Paineis.module.css';

const PERGUNTA = 'Quem está retirando?';
const PESSOAS_CARREGANDO = 4;

interface PainelEntregarProps {
  encomenda: EncomendaPendenteResponseDTO;
  moradores: MoradorResponseDTO[];
  aviso: string | null;
  aoEscolher: () => void;
  aoEntregar: (retirada: RetiradaResponseDTO) => void;
}

export function PainelEntregar({ encomenda, moradores, aviso, aoEscolher, aoEntregar }: PainelEntregarProps) {
  const { usuario } = useSessao();
  const area = useRef<HTMLDivElement>(null);
  const [escolha, setEscolha] = useState(NINGUEM_ESCOLHIDO);
  const [conferiu, setConferiu] = useState(false);
  const { enviando, falhou, enviar } = useEnvio();
  const { id, unidade, ramal, destinatario, descricao, volumes, chegada, diasParada } = encomenda;
  const pessoas = [...moradores]
    .sort((a, b) => Number(b.nome === destinatario) - Number(a.nome === destinatario))
    .map(({ nome }) => ({ nome, detalhe: nome === destinatario ? 'Nome na encomenda' : 'Mora na unidade' }));

  const confirmar = () => {
    setConferiu(true);
    const retiradaPor = pessoaEscolhida(escolha);
    if (!retiradaPor) {
      const campo = escolha.outraPessoa ? 'input:not([type="radio"])' : 'input';
      area.current?.querySelector<HTMLInputElement>(campo)?.focus();
      return;
    }
    enviar(async () => {
      const dados = {
        idEncomenda: id,
        retiradaPor: escolha.outraPessoa ? capitalizarNome(retiradaPor) : retiradaPor,
      };
      aoEntregar(await registrarRetirada(dados, usuario?.nome ?? ''));
    });
  };

  return (
    <>
      <Etiqueta
        tom={tomDaEspera(diasParada)}
        icone={iconeDaEncomenda(descricao)}
        titulo={formatarUnidade(unidade)}
        iconeDoAviso={Clock}
        aviso={aviso ?? descreverSituacaoNaPortaria(diasParada)}
        pessoa={{ nome: destinatario, ramal }}
      />
      <CamposDoDetalhe
        campos={[
          { icone: iconeDaEncomenda(descricao), rotulo: 'O que é', valor: descreverEncomenda(encomenda) },
          {
            icone: CalendarCheck,
            rotulo: volumes === 1 ? 'Chegou' : 'Chegaram',
            valor: comMaiuscula(escreverMomento(chegada, AGORA_FICTICIO)),
          },
        ]}
      />
      <div ref={area}>
        <h3 className={styles.pergunta}>{PERGUNTA}</h3>
        <EscolhaDePessoa
          rotulo={PERGUNTA}
          rotuloDaOutra="Nome de quem está retirando"
          compacta
          pessoas={pessoas}
          escolha={escolha}
          aoMudar={(nova) => {
            setEscolha(nova);
            aoEscolher();
          }}
          erro={conferiu ? validarQuemRetirou(escolha) : null}
        />
      </div>
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <Botao
        className={styles.confirmar}
        tamanho="lg"
        icone={PackageCheck}
        carregando={enviando}
        onClick={confirmar}
      >
        Confirmar retirada
      </Botao>
    </>
  );
}

export function PainelEntregarCarregando() {
  return (
    <>
      <EtiquetaCarregando />
      <CamposCarregando quantos={2} />
      <div>
        <h3 className={styles.pergunta}>{PERGUNTA}</h3>
        <PessoasCarregando quantas={PESSOAS_CARREGANDO} compacta />
      </div>
      <Osso className={styles.confirmar} altura={50} />
    </>
  );
}
