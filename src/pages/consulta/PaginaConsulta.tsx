import { useCallback, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { Cracha, CrachaCarregando } from '@/components/consulta/Cracha';
import { HistoricoCarregando, HistoricoDeVisitas } from '@/components/consulta/HistoricoDeVisitas';
import { ListaDePessoas, PessoasDaBuscaCarregando } from '@/components/consulta/ListaDePessoas';
import { ID_DA_PESSOA_NOVA, criarPessoaNova } from '@/components/consulta/pessoaNova';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { Esqueleto } from '@/components/ui/Esqueleto';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { caminhos } from '@/routes/caminhos';
import { consultar, listarUnidades } from '@/services/consultaService';
import type { ConsultaResponseDTO, UnidadeResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import { normalizarTexto } from '@/utils/normalizarTexto';
import styles from './PaginaConsulta.module.css';

export function PaginaConsulta() {
  useTituloDaAba('Consulta');
  const [parametros] = useSearchParams();
  const { key } = useLocation();
  const busca = parametros.get('busca')?.trim() ?? '';

  if (!busca) return <Navigate to={caminhos.portaria} replace />;
  return <Consulta key={key} busca={busca} />;
}

function Consulta({ busca }: { busca: string }) {
  const buscar = useCallback(
    () => Promise.all([consultar(busca), listarUnidades()]).then(([consulta, unidades]) => ({ consulta, unidades })),
    [busca],
  );
  const { dados, falhou, tentarDeNovo } = useDados(buscar, { comEsqueleto: true });

  if (falhou) {
    return (
      <Cartao titulo={`Consulta de “${busca}”`}>
        <AvisoDaLista
          titulo="Não foi possível fazer a consulta"
          texto="Não libere a entrada sem conferir. Tente de novo ou interfone para a unidade."
          acao={
            <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          }
        />
      </Cartao>
    );
  }
  if (!dados) {
    return (
      <Esqueleto className={styles.tela}>
        <div className={styles.lista}>
          <PessoasDaBuscaCarregando busca={busca} />
        </div>
        <CrachaCarregando />
        <HistoricoCarregando className={styles.historico} />
      </Esqueleto>
    );
  }
  return <Resultado busca={busca} {...dados} />;
}

interface ResultadoProps {
  busca: string;
  consulta: ConsultaResponseDTO;
  unidades: UnidadeResponseDTO[];
}

function Resultado({ busca, consulta: { encontrou, pessoas }, unidades }: ResultadoProps) {
  const nova = useMemo(() => criarPessoaNova(busca), [busca]);
  const [idEscolhida, setIdEscolhida] = useState(encontrou ? (pessoas[0]?.id ?? nova.id) : nova.id);
  const [registros, setRegistros] = useState<Record<string, VisitaResponseDTO>>({});
  const tela = useRevelacao<HTMLDivElement>();
  const cracha = useRef<HTMLElement>(null);
  const empilhada = useConsultaMidia('(max-width: 1239px)');

  const mostrarNova = !encontrou || idEscolhida === ID_DA_PESSOA_NOVA;
  const lista = encontrou ? [...pessoas, ...(mostrarNova ? [nova] : [])] : [nova, ...pessoas];
  const escolhida = lista.find(({ id }) => id === idEscolhida) ?? nova;
  const registro = registros[escolhida.id] ?? null;
  const historico = registro ? { ...escolhida, visitas: [registro, ...escolhida.visitas] } : escolhida;

  const escolher = (id: string) => {
    setIdEscolhida(id);
    if (empilhada) requestAnimationFrame(() => cracha.current?.scrollIntoView({ block: 'start' }));
  };

  return (
    <div ref={tela} className={styles.tela}>
      <div className={styles.lista}>
        <ListaDePessoas
          busca={busca}
          encontrou={encontrou}
          pessoas={lista}
          idEscolhida={escolhida.id}
          aoEscolher={escolher}
          aoDizerQueNaoEstaNaLista={
            pessoas.length > 0 && idEscolhida !== ID_DA_PESSOA_NOVA ? () => escolher(ID_DA_PESSOA_NOVA) : null
          }
        />
      </div>
      <Cracha
        key={escolhida.id}
        ref={cracha}
        pessoa={escolhida}
        unidades={unidades}
        bloqueadaComMesmoNome={pessoas.some(
          ({ status, nome }) => status === 'BLOQUEADO' && normalizarTexto(nome) === normalizarTexto(busca),
        )}
        registro={registro}
        aoRegistrar={(visita) => setRegistros((atuais) => ({ ...atuais, [escolhida.id]: visita }))}
      />
      <HistoricoDeVisitas className={styles.historico} pessoa={historico} />
      <p className="visually-hidden" role="status">
        {escolhida.nome}, {pessoas.length} {pessoas.length === 1 ? 'resultado' : 'resultados'}
      </p>
    </div>
  );
}
