import { useCallback, useState } from 'react';
import { Bike, User } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Cracha } from '@/components/consulta/Cracha';
import { AvisoDaLista, ListaCarregando } from '@/components/portaria/EstadosDaLista';
import { TresPerguntas } from '@/components/registro/TresPerguntas';
import { Alternador } from '@/components/ui/Alternador';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { useDados } from '@/hooks/useDados';
import { useReconhecimento } from '@/hooks/useReconhecimento';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { ENTRADA_VAZIA, preencherComPessoa } from '@/regras/preenchimentoDaEntrada';
import { caminhoDoRegistro } from '@/routes/caminhos';
import { buscarPessoaAutorizada, listarUnidades } from '@/services/consultaService';
import type { PessoaConsultadaResponseDTO, UnidadeResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import type { TipoPessoa } from '@/types/dto/portaria';
import { normalizarTexto } from '@/utils/normalizarTexto';
import styles from './PaginaRegistrarEntrada.module.css';

const TIPOS = [
  { valor: 'VISITANTE' as const, rotulo: 'Visitante', icone: User },
  { valor: 'ENTREGADOR' as const, rotulo: 'Entregador', icone: Bike },
];

export function PaginaRegistrarEntrada() {
  useTituloDaAba('Registrar entrada');
  const { key } = useLocation();
  return <Carregamento key={key} />;
}

function Carregamento() {
  const [parametros] = useSearchParams();
  const idAutorizacao = Number(parametros.get('autorizacao'));
  const tipoPedido: TipoPessoa = parametros.get('tipo') === 'entregador' ? 'ENTREGADOR' : 'VISITANTE';
  const buscar = useCallback(
    () =>
      Promise.all([listarUnidades(), idAutorizacao ? buscarPessoaAutorizada(idAutorizacao) : null]).then(
        ([unidades, autorizada]) => ({ unidades, autorizada }),
      ),
    [idAutorizacao],
  );
  const { dados, falhou, tentarDeNovo } = useDados(buscar);

  if (dados) return <Registro {...dados} tipoPedido={tipoPedido} />;
  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <h1>Registrar entrada</h1>
      </header>
      <Cartao titulo={falhou ? 'Registro indisponível' : 'Carregando as unidades'}>
        {falhou ? (
          <AvisoDaLista
            titulo="Não foi possível carregar as unidades"
            texto="Sem elas não dá para registrar a entrada. Tente de novo."
            acao={
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            }
          />
        ) : (
          <ListaCarregando linhas={3} />
        )}
      </Cartao>
    </div>
  );
}

interface RegistroProps {
  unidades: UnidadeResponseDTO[];
  autorizada: PessoaConsultadaResponseDTO | null;
  tipoPedido: TipoPessoa;
}

function Registro({ unidades, autorizada, tipoPedido }: RegistroProps) {
  const navegar = useNavigate();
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

  const dizerQueNaoEhEssaPessoa = () => {
    setHomonimo(normalizarTexto(formulario.nome));
    setEstado((atual) => preencherComPessoa(atual, null));
  };

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <h1>Registrar entrada</h1>
        {bloqueada ? (
          registro ? null : (
            <Botao variante="secondary" onClick={dizerQueNaoEhEssaPessoa}>
              Não é essa pessoa
            </Botao>
          )
        ) : registro ? null : (
          <Alternador rotulo="Quem está entrando" opcoes={TIPOS} valor={tipo} aoMudar={setTipo} />
        )}
      </header>
      {bloqueada ? (
        <div className={styles.bloqueio}>
          <Cracha
            pessoa={bloqueada}
            unidades={unidades}
            bloqueadaComMesmoNome={false}
            registro={registro}
            aoRegistrar={setRegistro}
          />
        </div>
      ) : (
        <div className={styles.passos}>
          <TresPerguntas
            tipo={tipo}
            unidades={unidades}
            estado={estado}
            ehHomonimo={ehHomonimo}
            registro={registro}
            aoMudar={setEstado}
            aoReconhecer={reconhecer}
            aoRegistrar={setRegistro}
            aoRegistrarOutra={() => navegar(caminhoDoRegistro(tipo))}
          />
        </div>
      )}
      <p className="visually-hidden" role="status">
        {bloqueada && !registro ? `${bloqueada.nome} está com a entrada bloqueada.` : ''}
      </p>
    </div>
  );
}
