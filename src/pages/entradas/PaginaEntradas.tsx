import { useCallback, useRef, useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DetalheCarregando, DetalheDaEntrada } from '@/components/entradas/DetalheDaEntrada';
import { NavegacaoPorDia } from '@/components/entradas/NavegacaoPorDia';
import { TabelaCarregando, TabelaDeEntradas } from '@/components/entradas/TabelaDeEntradas';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { Ficha } from '@/components/ui/Ficha';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useDadosVisiveis } from '@/hooks/useDadosVisiveis';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { lerDiaDoEndereco } from '@/regras/calendario';
import { filtrarEntradas, nomearEntradasDoDia, resumirEntradas } from '@/regras/entradas';
import type { FiltroDeEntradas } from '@/regras/entradas';
import { FILTRO_DAS_OUTRAS } from '@/routes/caminhos';
import { buscarEntradasDoDia } from '@/services/entradasService';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaEntradas.module.css';

const HOJE = AGORA_FICTICIO.slice(0, 10);

const BUSCA = 'Procurar nesta lista';

const FILTROS: { valor: FiltroDeEntradas; rotulo: string }[] = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'VISITANTES', rotulo: 'Visitantes' },
  { valor: 'ENTREGADORES', rotulo: 'Entregadores' },
  { valor: 'OUTRAS', rotulo: 'Não entraram' },
];

export function PaginaEntradas() {
  useTituloDaAba('Entradas');
  const [parametros, setParametros] = useSearchParams();
  const dia = lerDiaDoEndereco(parametros.get('dia'), HOJE);
  const buscar = useCallback(() => buscarEntradasDoDia(dia), [dia]);
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscar, { comEsqueleto: true });
  const visiveis = useDadosVisiveis(dados, falhou);

  const filtroInicial = parametros.get('filtro') === FILTRO_DAS_OUTRAS ? 'OUTRAS' : 'TODAS';
  const mudarDia = (novo: string) => setParametros(novo === HOJE ? {} : { dia: novo });

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>{nomearEntradasDoDia(dia, HOJE)}</h1>
          <p aria-live="polite">
            {visiveis ? resumirEntradas(visiveis.entradas) : falhou ? '' : <Osso largura={210} />}
          </p>
        </div>
        <NavegacaoPorDia dia={dia} hoje={HOJE} primeiroDia={visiveis?.primeiroDia ?? null} aoMudar={mudarDia} />
      </header>
      {visiveis ? (
        <EntradasDoDia
          key={visiveis.dia}
          entradas={visiveis.entradas}
          filtroInicial={filtroInicial}
          aoAtualizar={atualizar}
        />
      ) : falhou ? (
        <section className={juntarClasses(styles.cartao, styles.semDados)}>
          <AvisoDaLista
            titulo="Não foi possível carregar as entradas"
            texto="Confira a conexão e tente de novo."
            acao={
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            }
          />
        </section>
      ) : (
        <EntradasCarregando filtro={filtroInicial} />
      )}
    </div>
  );
}

function EntradasCarregando({ filtro }: { filtro: FiltroDeEntradas }) {
  return (
    <Esqueleto className={styles.colunas}>
      <section className={styles.cartao}>
        <div className={styles.filtros}>
          <div className={styles.fichas}>
            {FILTROS.map(({ valor, rotulo }) => (
              <Ficha
                key={valor}
                rotulo={
                  <>
                    {rotulo} <Osso largura="1.8ch" />
                  </>
                }
                marcada={filtro === valor}
                aoClicar={() => undefined}
              />
            ))}
          </div>
          <CampoBusca className={styles.busca} rotulo={BUSCA} valor="" aoMudar={() => undefined} />
        </div>
        <div className={styles.rolagem}>
          <TabelaCarregando />
        </div>
      </section>
      <section className={juntarClasses(styles.cartao, styles.detalhe)}>
        <DetalheCarregando />
      </section>
    </Esqueleto>
  );
}

interface EntradasDoDiaProps {
  entradas: RegistroDeEntradaResponseDTO[];
  filtroInicial: FiltroDeEntradas;
  aoAtualizar: () => Promise<void>;
}

function EntradasDoDia({ entradas, filtroInicial, aoAtualizar }: EntradasDoDiaProps) {
  const [filtro, setFiltro] = useState<FiltroDeEntradas>(filtroInicial);
  const [busca, setBusca] = useState('');
  const [idEscolhida, setIdEscolhida] = useState(entradas[0]?.id ?? null);
  const colunas = useRevelacao<HTMLDivElement>();
  const detalhe = useRef<HTMLElement>(null);
  const empilhada = useConsultaMidia('(max-width: 1239px)');

  const visiveis = filtrarEntradas(entradas, filtro, busca);
  const escolhida = visiveis.find(({ id }) => id === idEscolhida) ?? visiveis[0] ?? null;

  const escolher = (id: number) => {
    setIdEscolhida(id);
    if (empilhada) requestAnimationFrame(() => detalhe.current?.scrollIntoView({ block: 'start' }));
  };

  const mostrarAnulada = async () => {
    await aoAtualizar();
    if (filtro !== 'OUTRAS') setFiltro('TODAS');
  };

  return (
    <div ref={colunas} className={styles.colunas}>
      <section className={styles.cartao} aria-label="Lista de entradas">
        <div className={styles.filtros}>
          <div className={styles.fichas} role="group" aria-label="Mostrar">
            {FILTROS.map(({ valor, rotulo }) => (
              <Ficha
                key={valor}
                rotulo={`${rotulo} ${filtrarEntradas(entradas, valor).length}`}
                marcada={filtro === valor}
                aoClicar={() => setFiltro(valor)}
              />
            ))}
          </div>
          <CampoBusca className={styles.busca} rotulo={BUSCA} valor={busca} aoMudar={setBusca} />
        </div>
        <div className={styles.rolagem}>
          {visiveis.length > 0 ? (
            <TabelaDeEntradas entradas={visiveis} idEscolhida={escolhida?.id ?? null} aoEscolher={escolher} />
          ) : busca.trim() ? (
            <AvisoDaLista
              titulo={`Nenhuma entrada com “${busca.trim()}”`}
              texto="Confira o nome ou a placa, ou procure em outro dia."
            />
          ) : (
            <AvisoDaLista titulo="Nenhuma entrada aqui" texto="Não houve registro deste tipo no dia." />
          )}
        </div>
      </section>
      <section ref={detalhe} className={juntarClasses(styles.cartao, styles.detalhe)} aria-label="Detalhes da entrada" data-revela-dentro>
        {escolhida ? (
          <DetalheDaEntrada key={escolhida.id} entrada={escolhida} aoAnular={mostrarAnulada} />
        ) : (
          <Aviso tom="neutro" icone={MousePointerClick} titulo="Nenhuma entrada para mostrar" />
        )}
      </section>
    </div>
  );
}
