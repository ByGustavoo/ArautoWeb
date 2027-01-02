import { useEffect, useRef, useState } from 'react';
import { CircleCheck, Package } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ListaDePendentes } from '@/components/encomendas/ListaDePendentes';
import { ListaDeRetiradas } from '@/components/encomendas/ListaDeRetiradas';
import { PainelChegada } from '@/components/encomendas/PainelChegada';
import { PainelEntregar } from '@/components/encomendas/PainelEntregar';
import { PainelRetirada } from '@/components/encomendas/PainelRetirada';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import tela from '@/components/ui/TelaComDetalhe.module.css';
import { TrilhoDeFiltros } from '@/components/ui/TrilhoDeFiltros';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useTrocaDeOpcao } from '@/hooks/useTrocaDeOpcao';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import {
  descreverEncomenda,
  descreverMaisAntiga,
  encomendaCombina,
  grupoDaEspera,
  resumirPendentes,
  resumirRetiradas,
  retiradaCombina,
  retiradaNoFiltro,
} from '@/regras/encomendas';
import type { FiltroDePendentes, FiltroDeRetiradas } from '@/regras/encomendas';
import { buscarEncomendas } from '@/services/encomendasService';
import type { EncomendasResponseDTO, RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaResponseDTO } from '@/types/dto/portaria';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { EncomendasCarregando } from './EncomendasCarregando';
import { BUSCA_DAS_ENCOMENDAS, FILTROS_DE_PENDENTES, FILTROS_DE_RETIRADAS } from './filtros';
import styles from './PaginaEncomendas.module.css';
import { TopoDasEncomendas } from './TopoDasEncomendas';
import type { AbaDaLista } from './TopoDasEncomendas';

function pedeChegada(parametros: URLSearchParams): boolean {
  return parametros.get('painel') === 'chegada';
}

export function PaginaEncomendas() {
  useTituloDaAba('Encomendas');
  const { key } = useLocation();
  const [parametros] = useSearchParams();
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscarEncomendas, { comEsqueleto: true });

  if (dados) return <Encomendas key={key} {...dados} aoAtualizar={atualizar} />;
  if (!falhou) return <EncomendasCarregando chegando={pedeChegada(parametros)} />;
  return (
    <div className={tela.tela}>
      <h1>Encomendas</h1>
      <section className={juntarClasses(tela.cartao, tela.semDados)}>
        <AvisoDaLista
          titulo="Não foi possível carregar as encomendas"
          texto="Tente de novo. Se continuar, anote a encomenda no papel e registre depois."
          acao={
            <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          }
        />
      </section>
    </div>
  );
}

interface EncomendasProps extends EncomendasResponseDTO {
  aoAtualizar: () => Promise<void>;
}

interface Confirmacao {
  titulo: string;
  texto: string;
  retirada?: RetiradaResponseDTO;
}

function Encomendas({ pendentes, retiradas, unidades, aoAtualizar }: EncomendasProps) {
  const [parametros] = useSearchParams();
  const { atualizar: atualizarResumo } = useEstadoDoResumo();
  const area = useRevelacao<HTMLDivElement>();
  const painelLateral = useRef<HTMLElement>(null);
  const botaoDaChegada = useRef<HTMLButtonElement>(null);
  const avisoDeSucesso = useRef<HTMLDivElement>(null);
  const empilhada = useConsultaMidia('(max-width: 1239px)');

  const [aba, setAba] = useState<AbaDaLista>('PENDENTES');
  const [busca, setBusca] = useState('');
  const [filtroDePendentes, setFiltroDePendentes] = useState<FiltroDePendentes>('TODAS');
  const [filtroDeRetiradas, setFiltroDeRetiradas] = useState<FiltroDeRetiradas>('TODAS');
  const [chegando, setChegando] = useState(() => pedeChegada(parametros));
  const [idEscolhida, setIdEscolhida] = useState<number | null>(() => Number(parametros.get('encomenda')) || null);
  const [idRetirada, setIdRetirada] = useState<number | null>(null);
  const [chegadas, setChegadas] = useState(0);
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);

  const emRetiradas = aba === 'RETIRADAS';
  const posicaoDaOpcao = emRetiradas
    ? FILTROS_DE_PENDENTES.length + FILTROS_DE_RETIRADAS.findIndex(({ valor }) => valor === filtroDeRetiradas)
    : FILTROS_DE_PENDENTES.findIndex(({ valor }) => valor === filtroDePendentes);
  useTrocaDeOpcao(area, posicaoDaOpcao, !chegando);

  const pendentesVisiveis = pendentes.filter(
    (encomenda) =>
      ['TODAS', grupoDaEspera(encomenda.diasParada)].includes(filtroDePendentes) && encomendaCombina(encomenda, busca),
  );
  const retiradasVisiveis = retiradas.filter(
    (candidata) => retiradaNoFiltro(candidata, filtroDeRetiradas, AGORA_FICTICIO) && retiradaCombina(candidata, busca),
  );
  const escolhida = pendentesVisiveis.find(({ id }) => id === idEscolhida) ?? null;
  const pendente = escolhida ?? pendentesVisiveis[0] ?? null;
  const retiradaEscolhida = retiradasVisiveis.find(({ id }) => id === idRetirada) ?? null;
  const retirada = retiradaEscolhida ?? retiradasVisiveis[0] ?? null;
  const moradoresDe = (unidade: Unidade) =>
    unidades.find((candidata) => chaveDaUnidade(candidata.unidade) === chaveDaUnidade(unidade))?.moradores ?? [];

  useEffect(() => {
    if (!confirmacao) return;
    avisoDeSucesso.current?.focus({ preventScroll: true });
    avisoDeSucesso.current?.scrollIntoView({ block: 'nearest' });
  }, [confirmacao]);

  const mostrarPainel = () => {
    if (empilhada) requestAnimationFrame(() => painelLateral.current?.scrollIntoView({ block: 'start' }));
  };
  const mudarAba = (nova: AbaDaLista) => {
    setAba(nova);
    setChegando(false);
    setConfirmacao(null);
  };
  const escolher = (id: number) => {
    setIdEscolhida(id);
    setChegando(false);
    setConfirmacao(null);
    mostrarPainel();
  };
  const escolherRetirada = (id: number) => {
    setIdRetirada(id);
    mostrarPainel();
  };
  const abrirChegada = () => {
    mudarAba('PENDENTES');
    setIdEscolhida(null);
    setChegando(true);
    painelLateral.current?.focus({ preventScroll: true });
    mostrarPainel();
  };
  const fecharChegada = () => {
    setChegando(false);
    setConfirmacao(null);
    botaoDaChegada.current?.focus();
  };
  const concluir = (nova: Confirmacao) => {
    setConfirmacao(nova);
    aoAtualizar();
    atualizarResumo();
  };
  const concluirChegada = (encomenda: EncomendaResponseDTO) => {
    setChegadas((total) => total + 1);
    concluir({
      titulo: 'Chegada registrada',
      texto: `${descreverEncomenda(encomenda)} para ${encomenda.destinatario}, ${formatarUnidade(encomenda.unidade)}.`,
    });
  };
  const concluirRetirada = (nova: RetiradaResponseDTO) => {
    setIdEscolhida(null);
    setIdRetirada(null);
    concluir({ titulo: 'Retirada registrada', texto: `${nova.retiradaPor} levou a encomenda.`, retirada: nova });
  };

  const avisoDaConfirmacao = confirmacao ? (
    <Aviso ref={avisoDeSucesso} tom="positivo" compacto icone={CircleCheck} titulo={confirmacao.titulo} role="status">
      <p>{confirmacao.texto}</p>
    </Aviso>
  ) : null;

  const desenharPainel = () => {
    if (chegando) {
      return (
        <PainelChegada
          key={chegadas}
          unidades={unidades}
          confirmacao={avisoDaConfirmacao}
          aoChegar={concluirChegada}
          aoFechar={fecharChegada}
        />
      );
    }
    const recemRetirada = confirmacao?.retirada;
    if (recemRetirada) {
      return (
        <PainelRetirada
          retirada={recemRetirada}
          moradores={moradoresDe(recemRetirada.unidade)}
          confirmacao={avisoDaConfirmacao}
        />
      );
    }
    if (emRetiradas) {
      return retirada ? (
        <PainelRetirada
          retirada={retirada}
          moradores={moradoresDe(retirada.unidade)}
          ultima={!retiradaEscolhida && retirada === retiradas[0]}
        />
      ) : (
        <Aviso tom="neutro" icone={Package} titulo="Nenhuma retirada para mostrar" />
      );
    }
    return pendente ? (
      <PainelEntregar
        key={pendente.id}
        encomenda={pendente}
        moradores={moradoresDe(pendente.unidade)}
        aviso={escolhida ? null : descreverMaisAntiga(pendente, pendentes)}
        aoEscolher={() => setIdEscolhida(pendente.id)}
        aoEntregar={concluirRetirada}
      />
    ) : (
      <Aviso tom="neutro" icone={Package} titulo="Nenhuma encomenda para mostrar" />
    );
  };

  const nomeDoPainel = chegando ? 'Registrar chegada' : emRetiradas ? 'Detalhes da retirada' : 'Entregar encomenda';

  return (
    <div className={juntarClasses(tela.tela, styles.tela)}>
      <TopoDasEncomendas
        ref={botaoDaChegada}
        resumo={emRetiradas ? resumirRetiradas(retiradas, AGORA_FICTICIO) : resumirPendentes(pendentes)}
        total={pendentes.length}
        aba={aba}
        chegando={chegando}
        aoMudarAba={mudarAba}
        aoAlternarChegada={chegando ? fecharChegada : abrirChegada}
      />
      <div ref={area} className={tela.colunas}>
        <section className={tela.cartao} aria-label={emRetiradas ? 'Encomendas já retiradas' : 'Encomendas para retirar'}>
          <div className={tela.filtros}>
            <CampoBusca className={tela.busca} rotulo={BUSCA_DAS_ENCOMENDAS} valor={busca} limpavel aoMudar={setBusca} />
            {emRetiradas ? (
              <TrilhoDeFiltros
                opcoes={FILTROS_DE_RETIRADAS}
                filtro={filtroDeRetiradas}
                contar={(valor) => retiradas.filter((item) => retiradaNoFiltro(item, valor, AGORA_FICTICIO)).length}
                aoMudar={setFiltroDeRetiradas}
              />
            ) : (
              <TrilhoDeFiltros
                opcoes={FILTROS_DE_PENDENTES}
                filtro={filtroDePendentes}
                contar={(valor) =>
                  pendentes.filter(({ diasParada }) => ['TODAS', grupoDaEspera(diasParada)].includes(valor)).length
                }
                aoMudar={setFiltroDePendentes}
              />
            )}
          </div>
          <div key={aba} className={tela.rolagem} data-lista>
            {(emRetiradas ? retiradasVisiveis : pendentesVisiveis).length === 0 ? (
              <ListaVazia busca={busca.trim()} emRetiradas={emRetiradas} />
            ) : emRetiradas ? (
              <ListaDeRetiradas
                retiradas={retiradasVisiveis}
                idEscolhida={retiradaEscolhida?.id ?? null}
                aoEscolher={escolherRetirada}
              />
            ) : (
              <ListaDePendentes
                encomendas={pendentesVisiveis}
                idEscolhida={chegando ? null : (escolhida?.id ?? null)}
                aoEscolher={escolher}
              />
            )}
          </div>
        </section>
        <section
          ref={painelLateral}
          className={juntarClasses(tela.cartao, tela.detalhe, styles.painel, chegando && styles.chegada)}
          aria-label={nomeDoPainel}
          tabIndex={-1}
          data-revela-dentro
        >
          {desenharPainel()}
        </section>
      </div>
    </div>
  );
}

function ListaVazia({ busca, emRetiradas }: { busca: string; emRetiradas: boolean }) {
  if (busca) {
    return (
      <AvisoDaLista
        titulo={`Nenhuma ${emRetiradas ? 'retirada' : 'encomenda'} com “${busca}”`}
        texto={`Confira o nome ou veja em ${emRetiradas ? 'Para retirar' : 'Já retiradas'}.`}
      />
    );
  }
  return emRetiradas ? (
    <AvisoDaLista titulo="Nenhuma retirada aqui" texto="Não houve retirada neste período." />
  ) : (
    <AvisoDaLista titulo="Nenhuma encomenda aqui" texto="Quando uma chegar, ela aparece nesta lista." />
  );
}
