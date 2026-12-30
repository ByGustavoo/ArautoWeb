import { useEffect, useId, useRef, useState } from 'react';
import { CircleCheck, Package } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ListaDePendentes } from '@/components/encomendas/ListaDePendentes';
import { ListaDeRetiradas } from '@/components/encomendas/ListaDeRetiradas';
import { PainelChegada } from '@/components/encomendas/PainelChegada';
import { PainelEntregar } from '@/components/encomendas/PainelEntregar';
import { PainelRetirada } from '@/components/encomendas/PainelRetirada';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Abas } from '@/components/ui/Abas';
import { Alternador } from '@/components/ui/Alternador';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Cartao } from '@/components/ui/Cartao';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { descreverEncomenda, encomendaCombina, retiradaCombina } from '@/regras/encomendas';
import { buscarEncomendas } from '@/services/encomendasService';
import type { EncomendasResponseDTO } from '@/types/dto/encomendas';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { EncomendasCarregando } from './EncomendasCarregando';
import { BUSCA_DAS_ENCOMENDAS, PAINEIS } from './paineis';
import type { PainelAberto } from './paineis';
import styles from './PaginaEncomendas.module.css';

type AbaDaLista = 'PENDENTES' | 'RETIRADAS';

const ROTULOS = {
  ENTREGA: 'Entregar encomenda',
  CHEGADA: 'Registrar chegada',
  RETIRADA: 'Detalhes da retirada',
};

function lerPainel(parametros: URLSearchParams): PainelAberto {
  return parametros.get('painel') === 'chegada' ? 'CHEGADA' : 'ENTREGA';
}

export function PaginaEncomendas() {
  useTituloDaAba('Encomendas');
  const { key } = useLocation();
  const [parametros] = useSearchParams();
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscarEncomendas, { comEsqueleto: true });

  if (dados) return <Encomendas key={key} {...dados} aoAtualizar={atualizar} />;
  if (!falhou) return <EncomendasCarregando painel={lerPainel(parametros)} />;
  return (
    <Cartao titulo="Encomendas">
      <AvisoDaLista
        titulo="Não foi possível carregar as encomendas"
        texto="Tente de novo. Se continuar, anote a encomenda no papel e registre depois."
        acao={
          <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
            Tentar de novo
          </Botao>
        }
      />
    </Cartao>
  );
}

interface EncomendasProps extends EncomendasResponseDTO {
  aoAtualizar: () => Promise<void>;
}

interface Confirmacao {
  titulo: string;
  texto: string;
}

function Encomendas({ pendentes, retiradas, unidades, aoAtualizar }: EncomendasProps) {
  const [parametros] = useSearchParams();
  const { atualizar: atualizarResumo } = useEstadoDoResumo();
  const idPedido = Number(parametros.get('encomenda'));
  const idConteudo = useId();
  const tela = useRevelacao<HTMLDivElement>();
  const painelLateral = useRef<HTMLElement>(null);
  const avisoDeSucesso = useRef<HTMLDivElement>(null);
  const empilhada = useConsultaMidia('(max-width: 1239px)');

  const [aba, setAba] = useState<AbaDaLista>('PENDENTES');
  const [busca, setBusca] = useState('');
  const [painel, setPainel] = useState(() => lerPainel(parametros));
  const [idEscolhida, setIdEscolhida] = useState(
    () => (pendentes.find(({ id }) => id === idPedido) ?? pendentes[0])?.id ?? null,
  );
  const [idRetirada, setIdRetirada] = useState<number | null>(null);
  const [chegadas, setChegadas] = useState(0);
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);

  const escolhida = pendentes.find(({ id }) => id === idEscolhida) ?? null;
  const retirada = retiradas.find(({ id }) => id === idRetirada) ?? retiradas[0] ?? null;
  const emRetiradas = aba === 'RETIRADAS';
  const moradoresDe = (unidade: Unidade) =>
    unidades.find((candidata) => chaveDaUnidade(candidata.unidade) === chaveDaUnidade(unidade))?.moradores ?? [];

  useEffect(() => {
    if (!confirmacao) return;
    avisoDeSucesso.current?.focus({ preventScroll: true });
    avisoDeSucesso.current?.scrollIntoView({ block: 'nearest' });
  }, [confirmacao]);

  const mudarPainel = (novo: PainelAberto) => {
    setPainel(novo);
    setConfirmacao(null);
  };
  const mudarAba = (nova: AbaDaLista) => {
    setAba(nova);
    setConfirmacao(null);
  };
  const mostrarPainel = () => {
    if (empilhada) requestAnimationFrame(() => painelLateral.current?.scrollIntoView({ block: 'start' }));
  };
  const escolher = (id: number) => {
    setIdEscolhida(id);
    mudarPainel('ENTREGA');
    mostrarPainel();
  };
  const escolherRetirada = (id: number) => {
    setIdRetirada(id);
    mostrarPainel();
  };
  const concluir = async (nova: Confirmacao) => {
    await Promise.all([aoAtualizar(), atualizarResumo()]);
    setConfirmacao(nova);
  };

  return (
    <div ref={tela} className={styles.tela}>
      <h1 className="visually-hidden">Encomendas</h1>
      <section className={styles.cartao} aria-label="Lista de encomendas">
        <div className={styles.topo}>
          <Abas
            rotulo="Situação das encomendas"
            abas={[
              { valor: 'PENDENTES', rotulo: 'Para retirar', total: pendentes.length },
              { valor: 'RETIRADAS', rotulo: 'Retiradas' },
            ]}
            valor={aba}
            idPainel={idConteudo}
            aoMudar={mudarAba}
          />
          <CampoBusca
            className={styles.busca}
            rotulo={BUSCA_DAS_ENCOMENDAS}
            valor={busca}
            aoMudar={setBusca}
          />
        </div>
        <div
          className={styles.conteudo}
          id={idConteudo}
          role="tabpanel"
          aria-label={emRetiradas ? 'Retiradas' : 'Para retirar'}
        >
          {emRetiradas ? (
            <ListaDeRetiradas
              retiradas={retiradas.filter((candidata) => retiradaCombina(candidata, busca))}
              busca={busca}
              idEscolhida={retirada?.id ?? null}
              aoEscolher={escolherRetirada}
            />
          ) : (
            <ListaDePendentes
              encomendas={pendentes.filter((encomenda) => encomendaCombina(encomenda, busca))}
              busca={busca}
              idEscolhida={painel === 'ENTREGA' ? idEscolhida : null}
              aoEscolher={escolher}
            />
          )}
        </div>
      </section>

      <section
        ref={painelLateral}
        className={juntarClasses(styles.cartao, styles.painel, !emRetiradas && painel === 'CHEGADA' && styles.chegada)}
        aria-label={ROTULOS[emRetiradas ? 'RETIRADA' : painel]}
        data-revela-dentro
      >
        {emRetiradas ? (
          retirada ? (
            <PainelRetirada retirada={retirada} moradores={moradoresDe(retirada.unidade)} />
          ) : (
            <Aviso tom="neutro" icone={Package} titulo="Nenhuma retirada ainda" />
          )
        ) : (
          <>
            <Alternador rotulo="O que registrar" opcoes={PAINEIS} valor={painel} aoMudar={mudarPainel} />
            {confirmacao ? (
              <Aviso ref={avisoDeSucesso} tom="positivo" icone={CircleCheck} titulo={confirmacao.titulo} role="status">
                <p>{confirmacao.texto}</p>
              </Aviso>
            ) : null}
            {painel === 'CHEGADA' ? (
              <PainelChegada
                key={chegadas}
                unidades={unidades}
                aoChegar={(encomenda) => {
                  setChegadas((total) => total + 1);
                  concluir({
                    titulo: 'Chegada registrada',
                    texto: `${descreverEncomenda(encomenda)} para ${encomenda.destinatario}, ${formatarUnidade(encomenda.unidade)}.`,
                  });
                }}
              />
            ) : escolhida ? (
              <PainelEntregar
                key={escolhida.id}
                encomenda={escolhida}
                moradores={moradoresDe(escolhida.unidade)}
                aoEntregar={(retirada) => {
                  setIdEscolhida(null);
                  setIdRetirada(null);
                  concluir({
                    titulo: 'Retirada registrada',
                    texto: `${retirada.retiradaPor} retirou ${descreverEncomenda(retirada)}, ${formatarUnidade(retirada.unidade)}.`,
                  });
                }}
              />
            ) : (
              <Aviso
                tom="neutro"
                icone={Package}
                titulo={pendentes.length ? 'Escolha uma encomenda na lista' : 'Nenhuma encomenda para entregar'}
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}
