import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { PainelDaImportacao } from '@/components/registroDeAcoes/PainelDaImportacao';
import { PeriodoDoRegistro } from '@/components/registroDeAcoes/PeriodoDoRegistro';
import { AcoesCarregando, TabelaDeAcoes } from '@/components/registroDeAcoes/TabelaDeAcoes';
import { UsuarioDoRegistro } from '@/components/registroDeAcoes/UsuarioDoRegistro';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Esqueleto } from '@/components/ui/Esqueleto';
import { Ficha } from '@/components/ui/Ficha';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useDadosVisiveis } from '@/hooks/useDadosVisiveis';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useUsuario } from '@/providers/ProvedorSessao';
import { escreverPeriodo, lerPeriodo } from '@/regras/movimentoNoPeriodo';
import { PERIODOS_DO_REGISTRO, PERIODO_PADRAO_DO_REGISTRO, filtrarAcoes } from '@/regras/registroDeAcoes';
import type { FiltroDeAcoes } from '@/regras/registroDeAcoes';
import { buscarRegistroDeAcoes } from '@/services/registroDeAcoesService';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './PaginaRegistroDeAcoes.module.css';

const FILTROS: { valor: FiltroDeAcoes; rotulo: string }[] = [
  { valor: 'TUDO', rotulo: 'Tudo' },
  { valor: 'ENTRADAS', rotulo: 'Entradas' },
  { valor: 'ENCOMENDAS', rotulo: 'Encomendas' },
  { valor: 'AUTORIZACOES', rotulo: 'Autorizações' },
  { valor: 'CADASTRO', rotulo: 'Cadastro' },
  { valor: 'TURNO', rotulo: 'Turno' },
];

export function PaginaRegistroDeAcoes() {
  useTituloDaAba('Quem fez o quê');
  const usuarioAtual = useUsuario();
  const [parametros, setParametros] = useSearchParams();
  const periodo = useMemo(
    () => lerPeriodo(parametros, AGORA_FICTICIO, PERIODOS_DO_REGISTRO, PERIODO_PADRAO_DO_REGISTRO),
    [parametros],
  );
  const buscar = useCallback(() => buscarRegistroDeAcoes(periodo, usuarioAtual), [periodo, usuarioAtual]);
  const { dados, falhou, tentarDeNovo } = useDados(buscar, { comEsqueleto: true });

  const [filtro, setFiltro] = useState<FiltroDeAcoes>('TUDO');
  const [usuario, setUsuario] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [idAberta, setIdAberta] = useState<string | null>(null);
  const empilhada = useConsultaMidia('(max-width: 1239px)');

  const recebidos = useDadosVisiveis(dados, falhou);
  const colunas = useRevelacao<HTMLDivElement>(recebidos !== null);

  const acoes = useMemo(
    () => filtrarAcoes(recebidos?.acoes ?? [], { filtro, usuario, busca }),
    [recebidos, filtro, usuario, busca],
  );
  const aberta = acoes.find(({ id }) => id === idAberta);
  const procurado = busca.trim();

  const fechar = () => {
    setIdAberta(null);
    requestAnimationFrame(() => document.getElementById(`ver-${idAberta}`)?.focus());
  };

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>Quem fez o quê</h1>
          <p>Tudo o que foi registrado, com o nome e a hora</p>
        </div>
        <div className={styles.filtros} role="group" aria-label="Filtrar as ações">
          <CampoBusca
            className={styles.busca}
            rotulo="Pessoa, placa ou unidade"
            valor={busca}
            limpavel
            aoMudar={setBusca}
          />
          <PeriodoDoRegistro
            periodo={periodo}
            agora={AGORA_FICTICIO}
            aoMudar={(novo) =>
              setParametros(escreverPeriodo(novo, AGORA_FICTICIO, PERIODOS_DO_REGISTRO, PERIODO_PADRAO_DO_REGISTRO))
            }
          />
          <UsuarioDoRegistro usuarios={recebidos?.usuarios ?? []} escolhido={usuario} aoMudar={setUsuario} />
        </div>
      </header>
      <div
        ref={colunas}
        className={juntarClasses(
          styles.colunas,
          aberta && styles.comPainel,
          recebidos && !dados && styles.atualizando,
        )}
        aria-busy={!dados && !falhou}
      >
        <section className={styles.cartao} aria-label="Ações">
          <div className={styles.fichas} role="group" aria-label="Mostrar">
            {FILTROS.map(({ valor, rotulo }) => (
              <Ficha key={valor} rotulo={rotulo} marcada={filtro === valor} aoClicar={() => setFiltro(valor)} />
            ))}
          </div>
          <p className="visually-hidden" aria-live="polite">
            {dados ? `${acoes.length} ${acoes.length === 1 ? 'ação' : 'ações'}` : ''}
          </p>
          {falhou ? (
            <AvisoDaLista
              titulo="Não foi possível carregar as ações"
              texto="Confira a conexão e tente de novo."
              acao={
                <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                  Tentar de novo
                </Botao>
              }
            />
          ) : !recebidos ? (
            <Esqueleto className={styles.rolagem}>
              <AcoesCarregando />
            </Esqueleto>
          ) : acoes.length > 0 ? (
            <div
              key={`${filtro} ${usuario} ${busca} ${periodo.inicio} ${periodo.fim}`}
              className={styles.rolagem}
              role="region"
              aria-label="Lista de ações"
              tabIndex={empilhada ? undefined : 0}
            >
              <TabelaDeAcoes
                acoes={acoes}
                agora={AGORA_FICTICIO}
                idAberta={aberta?.id ?? null}
                parada={empilhada && aberta !== undefined}
                aoAbrir={setIdAberta}
              />
            </div>
          ) : procurado ? (
            <AvisoDaLista
              titulo={`Nenhuma ação com “${procurado}”`}
              texto="Confira o nome, a placa ou a unidade, ou procure em outro período."
            />
          ) : (
            <AvisoDaLista titulo="Nenhuma ação aqui" texto="Escolha outro período, tipo ou usuário." />
          )}
        </section>
        {aberta?.importacao ? (
          <PainelDaImportacao
            key={aberta.id}
            por={aberta.por}
            em={aberta.em}
            importacao={aberta.importacao}
            agora={AGORA_FICTICIO}
            aoFechar={fechar}
          />
        ) : null}
      </div>
    </div>
  );
}
