import type { ReactNode } from 'react';
import { Crown, Pencil, Trash2, UserMinus, UserPlus } from 'lucide-react';
import { PlacaDesenhada } from '@/components/comum/Placa';
import { Botao } from '@/components/ui/Botao';
import { Osso } from '@/components/ui/Esqueleto';
import { MenuDeAcoes } from '@/components/ui/MenuDeAcoes';
import { descreverVagas, descreverVeiculo } from '@/regras/moradia';
import type { MoradorResponseDTO, UnidadeResponseDTO, VeiculoResponseDTO } from '@/types/dto/consulta';
import { juntarClasses } from '@/utils/juntarClasses';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { variar } from '@/utils/variar';
import styles from './PaginaDaUnidade.module.css';

const emId = (texto: string) => normalizarTexto(texto).replace(/[^a-z0-9]+/g, '-');

export const ID_DE_ADICIONAR_MORADOR = 'adicionar-morador';
export const ID_DE_ADICIONAR_VEICULO = 'adicionar-veiculo';
export const ID_DE_EDITAR_UNIDADE = 'editar-unidade';
export const idDoMenuDoMorador = (nome: string) => `menu-do-morador-${emId(nome)}`;
export const idDoMenuDoVeiculo = (placa: string) => `menu-do-veiculo-${emId(placa)}`;

export type AcaoNaMoradia =
  | { tipo: 'MORADOR'; morador: MoradorResponseDTO | null }
  | { tipo: 'VEICULO'; veiculo: VeiculoResponseDTO | null }
  | { tipo: 'UNIDADE' }
  | { tipo: 'REMOVER_MORADOR'; morador: MoradorResponseDTO }
  | { tipo: 'REMOVER_VEICULO'; veiculo: VeiculoResponseDTO };

interface ListaDaMoradiaProps {
  unidade: UnidadeResponseDTO;
  podeEditar: boolean;
  destaque: string | null;
  aberta: AcaoNaMoradia | null;
  pergunta: ReactNode;
  aoAbrir: (acao: AcaoNaMoradia) => void;
  aoTornarTitular: (morador: MoradorResponseDTO) => void;
}

export function ListaDaMoradia({
  unidade: { moradores, veiculos, vagas },
  podeEditar,
  destaque,
  aberta,
  pergunta,
  aoAbrir,
  aoTornarTitular,
}: ListaDaMoradiaProps) {
  const textoDasVagas = descreverVagas(vagas);
  const removendoMorador = aberta?.tipo === 'REMOVER_MORADOR' ? aberta.morador.nome : null;
  const removendoVeiculo = aberta?.tipo === 'REMOVER_VEICULO' ? aberta.veiculo.placa : null;

  return (
    <>
      <Secao
        titulo="Moradores"
        idDoBotao={ID_DE_ADICIONAR_MORADOR}
        rotuloDoBotao="Adicionar morador"
        aoAdicionar={podeEditar && moradores.length > 0 ? () => aoAbrir({ tipo: 'MORADOR', morador: null }) : null}
      />
      {moradores.length > 0 ? (
        <ul className={styles.lista} aria-label="Moradores">
          {moradores.map((morador) => (
            <li key={morador.nome}>
              {morador.nome === removendoMorador ? (
                pergunta
              ) : (
                <div className={juntarClasses(styles.item, morador.nome === destaque && styles.novo)}>
                  <div className={styles.nome}>
                    <strong>{morador.nome}</strong>
                    <span>{morador.titular ? 'Titular' : 'Morador'}</span>
                  </div>
                  <span className={morador.telefone ? styles.telefone : styles.semTelefone}>
                    {morador.telefone ?? 'Sem telefone'}
                  </span>
                  {podeEditar ? (
                    <MenuDeAcoes
                      id={idDoMenuDoMorador(morador.nome)}
                      rotulo={`Ações de ${morador.nome}`}
                      acoes={[
                        { rotulo: 'Editar', icone: Pencil, aoEscolher: () => aoAbrir({ tipo: 'MORADOR', morador }) },
                        ...(morador.titular
                          ? []
                          : [{ rotulo: 'Tornar titular', icone: Crown, aoEscolher: () => aoTornarTitular(morador) }]),
                        {
                          rotulo: 'Remover da unidade',
                          icone: UserMinus,
                          perigo: true,
                          aoEscolher: () => aoAbrir({ tipo: 'REMOVER_MORADOR', morador }),
                        },
                      ]}
                    />
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.vazia}>
          <strong>Ninguém mora aqui</strong>
          <span>{podeEditar ? 'Comece pelo titular.' : 'Só o síndico cadastra moradores.'}</span>
          {podeEditar ? (
            <Botao
              id={ID_DE_ADICIONAR_MORADOR}
              variante="secondary"
              icone={UserPlus}
              onClick={() => aoAbrir({ tipo: 'MORADOR', morador: null })}
            >
              Cadastrar titular
            </Botao>
          ) : null}
        </div>
      )}

      <Secao
        titulo="Veículos"
        detalhe={veiculos.length > 1 ? textoDasVagas : ''}
        idDoBotao={ID_DE_ADICIONAR_VEICULO}
        rotuloDoBotao="Adicionar veículo"
        aoAdicionar={podeEditar ? () => aoAbrir({ tipo: 'VEICULO', veiculo: null }) : null}
      />
      {veiculos.length > 0 ? (
        <ul className={styles.lista} aria-label="Veículos">
          {veiculos.map((veiculo) => (
            <li key={veiculo.placa}>
              {veiculo.placa === removendoVeiculo ? (
                pergunta
              ) : (
                <div className={juntarClasses(styles.item, veiculo.placa === destaque && styles.novo)}>
                  <div className={styles.nome}>
                    <strong>{descreverVeiculo(veiculo)}</strong>
                    {veiculos.length === 1 ? <span>{textoDasVagas || 'Sem vaga cadastrada'}</span> : null}
                  </div>
                  <PlacaDesenhada pequena>{veiculo.placa}</PlacaDesenhada>
                  {podeEditar ? (
                    <MenuDeAcoes
                      id={idDoMenuDoVeiculo(veiculo.placa)}
                      rotulo={`Ações de ${descreverVeiculo(veiculo)}`}
                      acoes={[
                        { rotulo: 'Editar', icone: Pencil, aoEscolher: () => aoAbrir({ tipo: 'VEICULO', veiculo }) },
                        {
                          rotulo: 'Remover veículo',
                          icone: Trash2,
                          perigo: true,
                          aoEscolher: () => aoAbrir({ tipo: 'REMOVER_VEICULO', veiculo }),
                        },
                      ]}
                    />
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.vazia}>
          <strong>Nenhum veículo</strong>
          <span>{textoDasVagas || 'Sem vaga cadastrada'}</span>
        </div>
      )}
    </>
  );
}

const MORADORES_CARREGANDO = 3;

export function MoradoresCarregando({ podeEditar }: { podeEditar: boolean }) {
  const aoAdicionar = podeEditar ? () => undefined : null;
  return (
    <>
      <Secao titulo="Moradores" aoAdicionar={aoAdicionar} />
      <ul className={styles.lista}>
        {Array.from({ length: MORADORES_CARREGANDO }, (_, linha) => (
          <li key={linha} className={styles.item}>
            <div className={styles.nome}>
              <strong>
                <Osso largura={variar(linha, 78, 112)} />
              </strong>
              <span>
                <Osso largura={52} />
              </span>
            </div>
            <span className={styles.telefone}>
              <Osso largura={124} />
            </span>
            {podeEditar ? <Osso largura={34} altura={34} /> : null}
          </li>
        ))}
      </ul>
      <Secao titulo="Veículos" aoAdicionar={aoAdicionar} />
      <div className={styles.item}>
        <div className={styles.nome}>
          <strong>
            <Osso largura={124} />
          </strong>
          <span>
            <Osso largura={82} />
          </span>
        </div>
        <Osso largura={122} altura={48} />
        {podeEditar ? <Osso largura={34} altura={34} /> : null}
      </div>
    </>
  );
}

interface SecaoProps {
  titulo: string;
  detalhe?: string;
  idDoBotao?: string;
  rotuloDoBotao?: string;
  aoAdicionar: (() => void) | null;
}

function Secao({ titulo, detalhe, idDoBotao, rotuloDoBotao, aoAdicionar }: SecaoProps) {
  return (
    <header className={styles.secao}>
      <h2>{titulo}</h2>
      {detalhe ? <span>{detalhe}</span> : null}
      {aoAdicionar ? (
        <button id={idDoBotao} type="button" aria-label={rotuloDoBotao} onClick={aoAdicionar}>
          Adicionar
        </button>
      ) : null}
    </header>
  );
}
