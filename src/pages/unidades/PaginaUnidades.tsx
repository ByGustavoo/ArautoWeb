import { useCallback, useEffect, useRef, useState } from 'react';
import { CircleCheck, Plus } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { AvisoDaLista, ListaCarregando } from '@/components/portaria/EstadosDaLista';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Cartao } from '@/components/ui/Cartao';
import { Ficha } from '@/components/ui/Ficha';
import { CartaoDaUnidade } from '@/components/unidades/CartaoDaUnidade';
import { PainelNovaUnidade } from '@/components/unidades/PainelNovaUnidade';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useSessao } from '@/providers/ProvedorSessao';
import {
  FILTRO_DE_CASAS,
  FILTRO_DE_TODAS,
  filtrarUnidades,
  filtroDaUnidade,
  listarBlocos,
  resumirUnidades,
} from '@/regras/unidades';
import type { EstadoDasUnidades } from '@/routes/caminhos';
import { buscarUnidades, cadastrarUnidade } from '@/services/unidadesService';
import type { UnidadeDaListaResponseDTO } from '@/types/dto/unidades';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaUnidades.module.css';

export function PaginaUnidades() {
  useTituloDaAba('Unidades e moradores');
  const { usuario } = useSessao();
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscarUnidades);

  if (dados && usuario) return <Unidades unidades={dados} usuario={usuario} aoAtualizar={atualizar} />;
  return (
    <Cartao titulo="Unidades e moradores">
      {falhou ? (
        <AvisoDaLista
          titulo="Não foi possível carregar as unidades"
          texto="Tente de novo em alguns instantes."
          acao={
            <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          }
        />
      ) : (
        <ListaCarregando linhas={8} />
      )}
    </Cartao>
  );
}

interface UnidadesProps {
  unidades: UnidadeDaListaResponseDTO[];
  usuario: UsuarioResponseDTO;
  aoAtualizar: () => Promise<void>;
}

function Unidades({ unidades, usuario, aoAtualizar }: UnidadesProps) {
  const excluida = (useLocation().state as EstadoDasUnidades | null)?.excluida;
  const avisoDeExclusao = useRef<HTMLDivElement>(null);
  const ehSindico = usuario.perfil === 'SINDICO';
  const empilhada = useConsultaMidia('(max-width: 1239px)');
  const botaoNova = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLElement>(null);
  const acoes = useRef<HTMLDivElement>(null);
  const cartaoDestacado = useRef<HTMLAnchorElement>(null);

  const [filtro, setFiltro] = useState(FILTRO_DE_TODAS);
  const [busca, setBusca] = useState('');
  const [cadastrando, setCadastrando] = useState(false);
  const [destaque, setDestaque] = useState<string | null>(null);

  const filtros = [
    { valor: FILTRO_DE_TODAS, rotulo: 'Todos' },
    ...listarBlocos(unidades).map((bloco) => ({ valor: bloco, rotulo: `Bloco ${bloco}` })),
    ...(unidades.some(({ unidade }) => 'casa' in unidade) ? [{ valor: FILTRO_DE_CASAS, rotulo: 'Casas' }] : []),
  ];
  const procurado = busca.trim();
  const encontradas = filtrarUnidades(unidades, filtro, busca);

  const destacar = useCallback((unidade: Unidade | null) => {
    setDestaque(unidade && chaveDaUnidade(unidade));
    if (!unidade) return;
    setBusca('');
    setFiltro((atual) => (atual === FILTRO_DE_TODAS ? atual : filtroDaUnidade(unidade)));
  }, []);

  useEffect(() => {
    if (!destaque || empilhada) return;
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cartaoDestacado.current?.scrollIntoView({ block: 'nearest', behavior: semMovimento ? 'auto' : 'smooth' });
  }, [destaque, empilhada]);

  useEffect(() => {
    if (excluida) avisoDeExclusao.current?.focus({ preventScroll: true });
  }, [excluida]);

  useEffect(() => {
    if (cadastrando && empilhada) painel.current?.scrollIntoView({ block: 'start' });
  }, [cadastrando, empilhada]);

  const buscar = (texto: string) => {
    if (!procurado && texto.trim()) setFiltro(FILTRO_DE_TODAS);
    setBusca(texto);
  };
  const limparBusca = () => {
    setBusca('');
    acoes.current?.querySelector('input')?.focus();
  };
  const abrirCadastro = () => {
    if (cadastrando) painel.current?.querySelector('h2')?.focus();
    setCadastrando(true);
  };
  const fecharCadastro = () => {
    setCadastrando(false);
    setDestaque(null);
    botaoNova.current?.focus();
  };

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>Unidades e moradores</h1>
          <p>{resumirUnidades(unidades)}</p>
        </div>
        <div ref={acoes} className={styles.acoes}>
          <CampoBusca
            className={styles.busca}
            rotulo="Unidade, morador ou placa"
            valor={busca}
            limpavel
            aoMudar={buscar}
          />
          {ehSindico ? (
            <Botao ref={botaoNova} className={styles.nova} icone={Plus} onClick={abrirCadastro}>
              Nova unidade
            </Botao>
          ) : null}
        </div>
      </header>

      {excluida && !cadastrando ? (
        <Aviso ref={avisoDeExclusao} tom="positivo" compacto icone={CircleCheck} titulo={`${excluida} excluída`} role="status">
          Ela não aparece mais na lista, na busca nem em Encomendas.
        </Aviso>
      ) : null}

      <div className={styles.fichas} role="group" aria-label="Mostrar">
        {filtros.map(({ valor, rotulo }) => (
          <Ficha key={valor} rotulo={rotulo} marcada={filtro === valor} aoClicar={() => setFiltro(valor)} />
        ))}
      </div>

      <p className={procurado && encontradas.length > 0 ? styles.resultado : 'visually-hidden'} role="status">
        {procurado
          ? `${encontradas.length || 'Nenhuma'} ${encontradas.length > 1 ? 'unidades' : 'unidade'} com “${procurado}”`
          : ''}
      </p>

      <div className={juntarClasses(styles.conteudo, cadastrando && styles.comPainel)}>
        {encontradas.length > 0 ? (
          <ul className={styles.grade} aria-label="Unidades">
            {encontradas.map((encontrada) => {
              const chave = chaveDaUnidade(encontrada.unidade.unidade);
              return (
                <li key={chave}>
                  <CartaoDaUnidade
                    ref={chave === destaque ? cartaoDestacado : undefined}
                    encontrada={encontrada}
                    busca={busca}
                    destacado={chave === destaque}
                    podeCadastrar={ehSindico}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.vazio}>
            <strong>{procurado ? `Nada com “${procurado}”` : 'Nenhuma unidade cadastrada'}</strong>
            <span>
              {procurado
                ? filtro === FILTRO_DE_TODAS
                  ? 'Confira a unidade, o nome do morador ou a placa.'
                  : 'Confira a busca ou procure em Todos.'
                : 'As unidades cadastradas aparecem aqui.'}
            </span>
            {procurado ? (
              <Botao variante="secondary" onClick={limparBusca}>
                Limpar a busca
              </Botao>
            ) : null}
          </div>
        )}
        {cadastrando ? (
          <aside ref={painel} className={styles.painel} aria-label="Nova unidade">
            <PainelNovaUnidade
              unidades={unidades}
              inicial={
                filtro === FILTRO_DE_CASAS
                  ? { tipo: 'CASA', bloco: '' }
                  : { tipo: 'APARTAMENTO', bloco: filtro === FILTRO_DE_TODAS ? '' : filtro }
              }
              aoCadastrar={async (dados) => {
                const cadastrada = await cadastrarUnidade(dados, usuario);
                await aoAtualizar();
                destacar(cadastrada.unidade);
                return cadastrada;
              }}
              aoDestacar={destacar}
              aoFechar={fecharCadastro}
            />
          </aside>
        ) : null}
      </div>
    </div>
  );
}
