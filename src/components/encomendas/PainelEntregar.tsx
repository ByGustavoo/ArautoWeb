import { useRef, useState } from 'react';
import { PackageCheck } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { Osso } from '@/components/ui/Esqueleto';
import { EscolhaDePessoa, PessoasCarregando } from '@/components/ui/EscolhaDePessoa';
import { useEnvio } from '@/hooks/useEnvio';
import { useSessao } from '@/providers/ProvedorSessao';
import {
  DIAS_PARA_DESTACAR_ENCOMENDA,
  descreverEncomenda,
  descreverEspera,
  validarQuemRetirou,
} from '@/regras/encomendas';
import { NINGUEM_ESCOLHIDO, pessoaEscolhida } from '@/regras/escolhaDePessoa';
import { registrarRetirada } from '@/services/encomendasService';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { CicloCarregando, CicloDaEncomenda } from './CicloDaEncomenda';
import { SeloDeDias } from './SeloDeDias';
import styles from './Encomendas.module.css';

const PERGUNTA = 'Quem está retirando?';
const PESSOAS_CARREGANDO = 4;

interface PainelEntregarProps {
  encomenda: EncomendaPendenteResponseDTO;
  moradores: MoradorResponseDTO[];
  aoEntregar: (retirada: RetiradaResponseDTO) => void;
}

function escreverEspera(dias: number): string {
  if (dias >= DIAS_PARA_DESTACAR_ENCOMENDA) return `Parada há ${dias} dias`;
  return dias <= 0 ? 'Chegou hoje' : `Há ${descreverEspera(dias)}`;
}

export function PainelEntregar({ encomenda, moradores, aoEntregar }: PainelEntregarProps) {
  const { usuario } = useSessao();
  const area = useRef<HTMLDivElement>(null);
  const [escolha, setEscolha] = useState(NINGUEM_ESCOLHIDO);
  const [conferiu, setConferiu] = useState(false);
  const { enviando, falhou, enviar } = useEnvio();
  const { id, unidade, ramal, destinatario, diasParada } = encomenda;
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
      <header className={styles.identificacao}>
        <div>
          <h2>{formatarUnidade(unidade)}</h2>
          <p>Ramal {ramal}</p>
        </div>
        <SeloDeDias dias={diasParada}>{escreverEspera(diasParada)}</SeloDeDias>
      </header>
      <p className={styles.conteudo}>{descreverEncomenda(encomenda)}</p>
      <CicloDaEncomenda encomenda={encomenda} dias={diasParada}>
        <h3 className={styles.pergunta}>{PERGUNTA}</h3>
      </CicloDaEncomenda>
      <div ref={area}>
        <EscolhaDePessoa
          rotulo={PERGUNTA}
          rotuloDaOutra="Nome de quem está retirando"
          pessoas={pessoas}
          escolha={escolha}
          aoMudar={setEscolha}
          erro={conferiu ? validarQuemRetirou(escolha) : null}
        />
      </div>
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <Botao
        className={styles.confirmar}
        tamanho="lg"
        larguraTotal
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
      <header className={styles.identificacao}>
        <div>
          <h2>
            <Osso largura={146} />
          </h2>
          <p>
            <Osso largura={84} />
          </p>
        </div>
        <Osso largura={128} altura={24} />
      </header>
      <p className={styles.conteudo}>
        <Osso largura={156} />
      </p>
      <CicloCarregando>
        <h3 className={styles.pergunta}>{PERGUNTA}</h3>
      </CicloCarregando>
      <PessoasCarregando quantas={PESSOAS_CARREGANDO} />
      <Osso className={styles.confirmar} largura="100%" altura={52} />
    </>
  );
}
