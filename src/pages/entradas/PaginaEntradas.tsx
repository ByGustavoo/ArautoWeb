import { useCallback, useRef, useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DetalheDaEntrada } from '@/components/entradas/DetalheDaEntrada';
import { NavegacaoPorDia } from '@/components/entradas/NavegacaoPorDia';
import { TabelaDeEntradas } from '@/components/entradas/TabelaDeEntradas';
import { AvisoDaLista, ListaCarregando } from '@/components/portaria/EstadosDaLista';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Ficha } from '@/components/ui/Ficha';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { lerDiaDoEndereco } from '@/regras/calendario';
import { filtrarEntradas, resumirEntradas } from '@/regras/entradas';
import type { FiltroDeEntradas } from '@/regras/entradas';
import { FILTRO_DAS_OUTRAS } from '@/routes/caminhos';
import { buscarEntradasDoDia } from '@/services/entradasService';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaEntradas.module.css';

const HOJE = AGORA_FICTICIO.slice(0, 10);

const FILTROS: { valor: FiltroDeEntradas; rotulo: string }[] = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'VISITANTES', rotulo: 'Visitantes' },
  { valor: 'ENTREGADORES', rotulo: 'Entregadores' },
  { valor: 'OUTRAS', rotulo: 'Outras' },
];

export function PaginaEntradas() {
  useTituloDaAba('Entradas');
  const [parametros, setParametros] = useSearchParams();
  const dia = lerDiaDoEndereco(parametros.get('dia'), HOJE);
  const buscar = useCallback(() => buscarEntradasDoDia(dia), [dia]);
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscar);

  const mudarDia = (novo: string) => setParametros(novo === HOJE ? {} : { dia: novo });

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>Entradas</h1>
          <p aria-live="polite">{dados ? resumirEntradas(dados.entradas) : falhou ? '' : 'Carregando…'}</p>
        </div>
        <NavegacaoPorDia dia={dia} hoje={HOJE} primeiroDia={dados?.primeiroDia ?? null} aoMudar={mudarDia} />
      </header>
      {dados ? (
        <EntradasDoDia
          key={dados.dia}
          entradas={dados.entradas}
          filtroInicial={parametros.get('filtro') === FILTRO_DAS_OUTRAS ? 'OUTRAS' : 'TODAS'}
          aoAtualizar={atualizar}
        />
      ) : (
        <section className={juntarClasses(styles.cartao, styles.semDados)}>
          {falhou ? (
            <AvisoDaLista
              titulo="Não foi possível carregar as entradas"
              texto="Confira a conexão e tente de novo."
              acao={
                <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                  Tentar de novo
                </Botao>
              }
            />
          ) : (
            <ListaCarregando linhas={8} />
          )}
        </section>
      )}
    </div>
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
    <div className={styles.colunas}>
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
          <CampoBusca className={styles.busca} rotulo="Nome ou placa" valor={busca} aoMudar={setBusca} />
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
      <section ref={detalhe} className={juntarClasses(styles.cartao, styles.detalhe)} aria-label="Detalhes da entrada">
        {escolhida ? (
          <DetalheDaEntrada key={escolhida.id} entrada={escolhida} aoAnular={mostrarAnulada} />
        ) : (
          <Aviso tom="neutro" icone={MousePointerClick} titulo="Nenhuma entrada para mostrar" />
        )}
      </section>
    </div>
  );
}
