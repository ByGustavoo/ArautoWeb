import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Building2, Clock, PackagePlus, UserRound } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { Contador } from '@/components/ui/Contador';
import { EscolhaPorFichas } from '@/components/ui/EscolhaPorFichas';
import { Seletor } from '@/components/ui/Seletor';
import { SeletorDeUnidade } from '@/components/ui/SeletorDeUnidade';
import { useEnvio } from '@/hooks/useEnvio';
import { useSessao } from '@/providers/ProvedorSessao';
import { CHEGADA_VAZIA, VOLUMES_MAXIMOS, validarChegada } from '@/regras/encomendas';
import type { FormularioDeChegada } from '@/regras/encomendas';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import { registrarChegada } from '@/services/encomendasService';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { EncomendaResponseDTO } from '@/types/dto/portaria';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { EscolhaDoTipo } from './EscolhaDoTipo';
import { Etiqueta } from './Etiqueta';
import styles from './Paineis.module.css';

const TRANSPORTADORAS = ['Mercado Livre', 'Correios', 'Amazon', 'Shopee', 'Jadlog'];
const OUTRA_PESSOA = 'outra-pessoa';

interface PainelChegadaProps {
  unidades: UnidadeResponseDTO[];
  confirmacao?: ReactNode;
  aoChegar: (encomenda: EncomendaResponseDTO) => void;
  aoFechar: () => void;
}

export function PainelChegada({ unidades, confirmacao, aoChegar, aoFechar }: PainelChegadaProps) {
  const prefixo = useId();
  const { usuario } = useSessao();
  const [destino, setDestino] = useState<UnidadeResponseDTO | null>(null);
  const [formulario, setFormulario] = useState<FormularioDeChegada>(CHEGADA_VAZIA);
  const [outraPessoa, setOutraPessoa] = useState(false);
  const [tentou, setTentou] = useState(false);
  const { enviando, falhou, enviar } = useEnvio();

  const erros = validarChegada(formulario);
  const erroDe = (campo: keyof typeof erros) => (tentou ? erros[campo] : undefined);
  const mudar = (mudanca: Partial<FormularioDeChegada>) => setFormulario((atual) => ({ ...atual, ...mudanca }));

  const escolherUnidade = (escolhida: UnidadeResponseDTO) => {
    const [unico, segundo] = escolhida.moradores;
    setDestino(escolhida);
    setOutraPessoa(!unico);
    mudar({ unidade: escolhida.unidade, destinatario: unico && !segundo ? unico.nome : '' });
  };
  const escolherDestinatario = (valor: string) => {
    setOutraPessoa(valor === OUTRA_PESSOA);
    mudar({ destinatario: valor === OUTRA_PESSOA ? '' : valor });
  };

  const registrar = () => {
    setTentou(true);
    const { unidade } = formulario;
    if (!unidade || erros.destinatario) {
      const campo = unidade ? (outraPessoa ? 'outra' : 'destinatario') : 'unidade';
      document.getElementById(`${prefixo}-${campo}`)?.focus();
      return;
    }
    enviar(async () => {
      const dados = {
        unidade,
        destinatario: outraPessoa ? capitalizarNome(formulario.destinatario) : formulario.destinatario,
        transportadora: formulario.transportadora.trim() || null,
        volumes: formulario.volumes,
        descricao: formulario.descricao.trim() || null,
      };
      aoChegar(await registrarChegada(dados, usuario?.nome ?? ''));
    });
  };

  return (
    <>
      <Etiqueta
        tom="recente"
        baixa
        icone={PackagePlus}
        titulo={destino ? formatarUnidade(destino.unidade) : 'Nova encomenda'}
        iconeDoAviso={Clock}
        aviso="Chegando agora"
        aoFechar={aoFechar}
      />
      {confirmacao}
      <div className={styles.destino}>
        <SeletorDeUnidade
          idCampo={`${prefixo}-unidade`}
          rotulo="Unidade"
          icone={Building2}
          textoVazio="Escolha"
          unidades={unidades}
          escolhida={destino}
          erro={erroDe('unidade')}
          aoEscolher={escolherUnidade}
        />
        <Seletor
          id={`${prefixo}-destinatario`}
          rotulo="Para quem é"
          icone={UserRound}
          opcoes={[
            ...(destino?.moradores ?? []).map(({ nome, titular }) => ({
              valor: nome,
              rotulo: nome,
              detalhe: titular ? 'Titular' : undefined,
            })),
            { valor: OUTRA_PESSOA, rotulo: 'Outra pessoa' },
          ]}
          valor={outraPessoa ? OUTRA_PESSOA : formulario.destinatario || null}
          textoVazio={destino ? 'Escolha' : 'Morador'}
          desabilitado={!destino}
          erro={destino && !outraPessoa ? erroDe('destinatario') : undefined}
          aoMudar={escolherDestinatario}
        />
      </div>
      {outraPessoa ? (
        <CampoTexto
          id={`${prefixo}-outra`}
          rotulo="Nome na encomenda"
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          erro={erroDe('destinatario')}
          value={formulario.destinatario}
          onChange={(evento) => mudar({ destinatario: evento.target.value })}
        />
      ) : null}
      <EscolhaPorFichas
        rotulo="Transportadora ou loja"
        rotuloDaOutra="Nome da transportadora ou loja"
        opcoes={TRANSPORTADORAS}
        valor={formulario.transportadora}
        aoMudar={(transportadora) => mudar({ transportadora })}
      />
      <EscolhaDoTipo valor={formulario.descricao} aoMudar={(descricao) => mudar({ descricao })} />
      <Contador
        rotulo="Quantos volumes"
        emLinha
        valor={formulario.volumes}
        minimo={1}
        maximo={VOLUMES_MAXIMOS}
        aoMudar={(volumes) => mudar({ volumes })}
      />
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <Botao
        className={styles.confirmar}
        tamanho="lg"
        icone={PackagePlus}
        carregando={enviando}
        onClick={registrar}
      >
        Registrar chegada
      </Botao>
    </>
  );
}
