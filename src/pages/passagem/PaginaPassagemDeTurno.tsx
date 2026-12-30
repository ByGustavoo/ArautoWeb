import { useCallback, useEffect, useRef, useState } from 'react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { FormularioDeRecado } from '@/components/passagem/FormularioDeRecado';
import { ListaDeRecados, RecadosCarregando, estaResolvido, idDaCaixa } from '@/components/passagem/ListaDeRecados';
import type { RecadoDaLista } from '@/components/passagem/ListaDeRecados';
import { NumerosDoTurno, NumerosDoTurnoCarregando } from '@/components/passagem/NumerosDoTurno';
import { ProximoTurno, ProximoTurnoCarregando } from '@/components/passagem/ProximoTurno';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { useDados } from '@/hooks/useDados';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { useSessao, useUsuario } from '@/providers/ProvedorSessao';
import { DIAS_DOS_RESOLVIDOS, RASCUNHO_VAZIO, descreverTurno, ordenarRecados } from '@/regras/passagemDeTurno';
import type { ErrosDoRecado } from '@/regras/passagemDeTurno';
import {
  buscarPassagemDeTurno,
  escreverRecado,
  marcarRecadosComoLidos,
  reabrirRecado,
  resolverRecado,
} from '@/services/passagemDeTurnoService';
import type { EscreverRecadoRequestDTO, PassagemDeTurnoResponseDTO } from '@/types/dto/passagemDeTurno';
import styles from './PaginaPassagemDeTurno.module.css';

const TITULO = 'Recados da portaria';

export function PaginaPassagemDeTurno() {
  useTituloDaAba(TITULO);
  const usuario = useUsuario();
  const [quemPassou, setQuemPassou] = useState<string | null>(null);
  return <RecadosDaPortaria key={usuario.id} quemPassou={quemPassou} aoPassar={setQuemPassou} />;
}

interface RecadosDaPortariaProps {
  quemPassou: string | null;
  aoPassar: (nome: string) => void;
}

function RecadosDaPortaria({ quemPassou, aoPassar }: RecadosDaPortariaProps) {
  const usuario = useUsuario();
  const buscar = useCallback(() => buscarPassagemDeTurno(usuario), [usuario]);
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscar, { comEsqueleto: true });

  if (dados) return <Passagem passagem={dados} quemPassou={quemPassou} aoPassar={aoPassar} aoAtualizar={atualizar} />;
  if (!falhou) return <PassagemCarregando />;
  return (
    <Cartao titulo={TITULO}>
      <AvisoDaLista
        titulo="Não foi possível carregar o turno"
        texto="Tente de novo antes de passar o turno."
        acao={
          <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
            Tentar de novo
          </Botao>
        }
      />
    </Cartao>
  );
}

const naoMudar = () => undefined;

function PassagemCarregando() {
  return (
    <Esqueleto className={styles.tela}>
      <header>
        <h1>{TITULO}</h1>
        <p className={styles.subtitulo}>
          <Osso largura={344} />
        </p>
      </header>
      <NumerosDoTurnoCarregando />
      <div className={styles.colunas}>
        <section className={styles.cartao}>
          <header className={styles.topo}>
            <h2>
              Para resolver <Osso largura="1ch" />
            </h2>
            <button type="button" className={styles.verResolvidos}>
              Ver resolvidos
            </button>
          </header>
          <div className={styles.rolagem}>
            <RecadosCarregando />
          </div>
          <FormularioDeRecado
            campo={{ current: null }}
            rascunho={RASCUNHO_VAZIO}
            erros={{}}
            aoMudar={naoMudar}
            aoValidar={naoMudar}
            aoEnviar={async () => undefined}
          />
        </section>
        <ProximoTurnoCarregando />
      </div>
    </Esqueleto>
  );
}

interface PassagemProps extends RecadosDaPortariaProps {
  passagem: PassagemDeTurnoResponseDTO;
  aoAtualizar: () => Promise<void>;
}

function Passagem({ passagem, quemPassou, aoPassar, aoAtualizar }: PassagemProps) {
  const usuario = useUsuario();
  const { passarTurnoPara } = useSessao();
  const { atualizar: atualizarResumo } = useEstadoDoResumo();
  const { turno, numeros, emAberto, resolvidos } = passagem;

  const tela = useRevelacao<HTMLDivElement>();
  const campoDoRecado = useRef<HTMLInputElement>(null);
  const rolagem = useRef<HTMLDivElement>(null);
  const tituloDosResolvidos = useRef<HTMLHeadingElement>(null);
  const [rascunho, setRascunho] = useState(RASCUNHO_VAZIO);
  const [errosDoRecado, setErrosDoRecado] = useState<ErrosDoRecado>({});
  const [vendoResolvidos, setVendoResolvidos] = useState(false);
  const [resolvidosAgora, setResolvidosAgora] = useState<number[]>([]);
  const [mudando, setMudando] = useState<number[]>([]);
  const [falhouAoMudar, setFalhouAoMudar] = useState(false);
  const [escolhendo, setEscolhendo] = useState(false);
  const [anuncio, setAnuncio] = useState('');

  const daLista = ordenarRecados<RecadoDaLista>([
    ...emAberto,
    ...resolvidos.filter(({ id }) => resolvidosAgora.includes(id)),
  ]);
  const anteriores = resolvidos.filter(({ id }) => !resolvidosAgora.includes(id));

  useEffect(() => {
    const naoLidos = emAberto.filter(({ lido }) => !lido).map(({ id }) => id);
    if (naoLidos.length === 0) return;
    marcarRecadosComoLidos(naoLidos, usuario).then(atualizarResumo, () => undefined);
  }, [emAberto, usuario, atualizarResumo]);

  useEffect(() => {
    if (vendoResolvidos) tituloDosResolvidos.current?.scrollIntoView({ block: 'nearest' });
  }, [vendoResolvidos]);

  const sincronizar = () => Promise.all([aoAtualizar(), atualizarResumo()]);

  const alternar = async (recado: RecadoDaLista) => {
    const { id } = recado;
    if (mudando.includes(id)) return;
    const reabrir = estaResolvido(recado);
    setFalhouAoMudar(false);
    setMudando((atuais) => [...atuais, id]);
    try {
      await (reabrir ? reabrirRecado(id, usuario) : resolverRecado(id, usuario));
      if (!reabrir) setResolvidosAgora((atuais) => [...atuais, id]);
      await sincronizar();
      if (reabrir) {
        setResolvidosAgora((atuais) => atuais.filter((outro) => outro !== id));
        requestAnimationFrame(() => document.getElementById(idDaCaixa(id))?.focus());
      }
      setAnuncio(reabrir ? 'O recado voltou para a lista dos que faltam resolver.' : 'Recado marcado como resolvido.');
    } catch {
      setFalhouAoMudar(true);
    } finally {
      setMudando((atuais) => atuais.filter((outro) => outro !== id));
    }
  };

  const adicionar = async (dados: EscreverRecadoRequestDTO) => {
    await escreverRecado(dados, usuario);
    await sincronizar();
    setRascunho(RASCUNHO_VAZIO);
    setAnuncio('Recado adicionado.');
    campoDoRecado.current?.focus();
    rolagem.current?.scrollTo({ top: 0 });
  };

  const temRascunho = () => {
    if (!rascunho.texto.trim()) return false;
    setEscolhendo(false);
    setErrosDoRecado({ texto: 'Adicione ou apague este recado antes de passar o turno.' });
    campoDoRecado.current?.focus();
    return true;
  };

  return (
    <div ref={tela} className={styles.tela}>
      <header>
        <h1>{TITULO}</h1>
        <p className={styles.subtitulo}>{descreverTurno(turno, AGORA_FICTICIO)}</p>
      </header>
      <NumerosDoTurno {...numeros} />

      <div className={styles.colunas}>
        <section className={styles.cartao} aria-labelledby="titulo-dos-recados">
          <header className={styles.topo}>
            <h2 id="titulo-dos-recados">
              Para resolver <span>{emAberto.length}</span>
            </h2>
            <button
              type="button"
              className={styles.verResolvidos}
              aria-expanded={vendoResolvidos}
              onClick={() => setVendoResolvidos(!vendoResolvidos)}
            >
              {vendoResolvidos ? 'Esconder resolvidos' : 'Ver resolvidos'}
            </button>
          </header>
          <div ref={rolagem} className={styles.rolagem}>
            {falhouAoMudar ? (
              <div className={styles.falha}>
                <AvisoDeFalha falha={{ tipo: 'CONEXAO' }} />
              </div>
            ) : null}
            {daLista.length > 0 ? (
              <ListaDeRecados
                rotulo="Recados para resolver"
                recados={daLista}
                mudando={mudando}
                resolvidosAgora={resolvidosAgora}
                compacta={vendoResolvidos}
                aoAlternar={alternar}
              />
            ) : (
              <AvisoDaLista titulo="Nenhum recado para resolver" texto="O que você escrever aqui passa para o próximo turno." />
            )}
            {vendoResolvidos ? (
              <>
                <h3 ref={tituloDosResolvidos} className={styles.grupo}>
                  Resolvidos nos últimos {DIAS_DOS_RESOLVIDOS} dias
                </h3>
                {anteriores.length > 0 ? (
                  <ListaDeRecados
                    rotulo="Recados resolvidos"
                    recados={anteriores}
                    mudando={mudando}
                    resolvidosAgora={resolvidosAgora}
                    compacta
                    aoAlternar={alternar}
                  />
                ) : (
                  <p className={styles.vazio}>Nenhum outro recado resolvido.</p>
                )}
              </>
            ) : null}
          </div>
          <FormularioDeRecado
            campo={campoDoRecado}
            rascunho={rascunho}
            erros={errosDoRecado}
            aoMudar={setRascunho}
            aoValidar={setErrosDoRecado}
            aoEnviar={adicionar}
          />
        </section>

        <ProximoTurno
          passagem={passagem}
          podePassar={turno?.idPorteiro === usuario.id}
          quemPassou={quemPassou}
          escolhendo={escolhendo}
          aoAbrirEscolha={() => (temRascunho() ? undefined : setEscolhendo(true))}
          aoVoltar={() => setEscolhendo(false)}
          aoEscolher={async (idUsuario) => {
            if (temRascunho()) return;
            await passarTurnoPara(idUsuario);
            aoPassar(usuario.nome);
          }}
        />
      </div>
      <p className="visually-hidden" role="status">
        {anuncio}
      </p>
    </div>
  );
}
