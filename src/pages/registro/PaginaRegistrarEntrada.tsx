import { useCallback, useState } from 'react';
import { Bike, User } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Cracha } from '@/components/consulta/Cracha';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { PerguntasCarregando } from '@/components/registro/PerguntasCarregando';
import { RegistroEmPassos } from '@/components/registro/RegistroEmPassos';
import { Alternador } from '@/components/ui/Alternador';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { Esqueleto } from '@/components/ui/Esqueleto';
import { useDados } from '@/hooks/useDados';
import { useReconhecimento } from '@/hooks/useReconhecimento';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { ENTRADA_VAZIA, preencherComPessoa } from '@/regras/preenchimentoDaEntrada';
import { caminhoDoRegistro } from '@/routes/caminhos';
import { buscarPessoaAutorizada, listarEsperadosDeHoje, listarUnidades } from '@/services/consultaService';
import type { PessoaConsultadaResponseDTO, UnidadeResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO, TipoPessoa } from '@/types/dto/portaria';
import { normalizarTexto } from '@/utils/normalizarTexto';
import styles from './PaginaRegistrarEntrada.module.css';

const TIPOS = [
  { valor: 'VISITANTE' as const, rotulo: 'Visitante', icone: User },
  { valor: 'ENTREGADOR' as const, rotulo: 'Entregador', icone: Bike },
];

const TITULO = 'Registrar entrada';
const QUEM_CHEGOU: Record<TipoPessoa, string> = {
  VISITANTE: 'Visitante chegou',
  ENTREGADOR: 'Entregador vai entrar',
};
const QUEM_ENTRA = 'Quem está entrando';

export function PaginaRegistrarEntrada() {
  useTituloDaAba(TITULO);
  const { key } = useLocation();
  const [parametros] = useSearchParams();
  const idAutorizacao = Number(parametros.get('autorizacao'));
  const tipoPedido: TipoPessoa = parametros.get('tipo') === 'entregador' ? 'ENTREGADOR' : 'VISITANTE';
  const buscar = useCallback(
    () =>
      Promise.all([
        listarUnidades(),
        listarEsperadosDeHoje(),
        idAutorizacao ? buscarPessoaAutorizada(idAutorizacao) : null,
      ]).then(([unidades, esperados, autorizada]) => ({ unidades, esperados, autorizada })),
    [idAutorizacao],
  );
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscar, { comEsqueleto: true });

  if (dados) return <Registro key={key} {...dados} tipoPedido={tipoPedido} aoTerminar={atualizar} />;
  if (!falhou) {
    return (
      <Esqueleto className={styles.tela}>
        <header className={styles.topo}>
          <h1>{QUEM_CHEGOU[tipoPedido]}</h1>
          <Alternador rotulo={QUEM_ENTRA} opcoes={TIPOS} valor={tipoPedido} aoMudar={() => undefined} />
        </header>
        <PerguntasCarregando tipo={tipoPedido} comAutorizacao={Boolean(idAutorizacao)} />
      </Esqueleto>
    );
  }
  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <h1>{TITULO}</h1>
      </header>
      <Cartao titulo="Registro indisponível">
        <AvisoDaLista
          titulo="Não foi possível carregar as unidades"
          texto="Sem elas não dá para registrar a entrada. Tente de novo."
          acao={
            <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          }
        />
      </Cartao>
    </div>
  );
}

interface RegistroProps {
  unidades: UnidadeResponseDTO[];
  esperados: AutorizacaoResponseDTO[];
  autorizada: PessoaConsultadaResponseDTO | null;
  tipoPedido: TipoPessoa;
  aoTerminar: () => void;
}

function Registro({ unidades, esperados, autorizada, tipoPedido, aoTerminar }: RegistroProps) {
  const navegar = useNavigate();
  const tela = useRevelacao<HTMLDivElement>();
  const [tipo, setTipo] = useState<TipoPessoa>(autorizada?.tipo === 'ENTREGADOR' ? 'ENTREGADOR' : tipoPedido);
  const [estado, setEstado] = useState(() =>
    autorizada
      ? preencherComPessoa(
          { ...ENTRADA_VAZIA, formulario: { ...ENTRADA_VAZIA.formulario, nome: autorizada.nome } },
          autorizada,
        )
      : ENTRADA_VAZIA,
  );
  const [homonimo, setHomonimo] = useState<string | null>(null);
  const [registro, setRegistro] = useState<VisitaResponseDTO | null>(null);

  const { pessoa, formulario } = estado;
  const ehHomonimo = homonimo !== null && normalizarTexto(formulario.nome) === homonimo;
  const bloqueada = pessoa?.status === 'BLOQUEADO' ? pessoa : null;

  const reconhecer = (encontrada: PessoaConsultadaResponseDTO | null) => {
    if (!registro) setEstado((atual) => preencherComPessoa(atual, ehHomonimo ? null : encontrada));
  };
  useReconhecimento(formulario.nome, reconhecer);

  const terminar = (visita: VisitaResponseDTO) => {
    setRegistro(visita);
    aoTerminar();
  };

  const dizerQueNaoEhEssaPessoa = () => {
    setHomonimo(normalizarTexto(formulario.nome));
    setEstado((atual) => preencherComPessoa(atual, null));
  };

  return (
    <div ref={tela} className={styles.tela}>
      <header className={styles.topo}>
        <h1>{QUEM_CHEGOU[tipo]}</h1>
        {bloqueada ? (
          registro ? null : (
            <Botao variante="secondary" onClick={dizerQueNaoEhEssaPessoa}>
              Não é essa pessoa
            </Botao>
          )
        ) : registro ? null : (
          <Alternador rotulo={QUEM_ENTRA} opcoes={TIPOS} valor={tipo} aoMudar={setTipo} />
        )}
      </header>
      {bloqueada ? (
        <div className={styles.bloqueio}>
          <Cracha
            pessoa={bloqueada}
            unidades={unidades}
            bloqueadaComMesmoNome={false}
            registro={registro}
            aoRegistrar={terminar}
          />
        </div>
      ) : (
        <RegistroEmPassos
          tipo={tipo}
          unidades={unidades}
          esperados={esperados}
          estado={estado}
          ehHomonimo={ehHomonimo}
          registro={registro}
          aoMudar={setEstado}
          aoReconhecer={reconhecer}
          aoRegistrar={terminar}
          aoRegistrarOutra={() => navegar(caminhoDoRegistro(tipo))}
        />
      )}
      <p className="visually-hidden" role="status">
        {bloqueada && !registro ? `${bloqueada.nome} está com a entrada bloqueada.` : ''}
      </p>
    </div>
  );
}
