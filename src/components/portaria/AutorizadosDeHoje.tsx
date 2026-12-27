import { LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { caminhoDoRegistroAutorizado } from '@/routes/caminhos';
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { AvisoDaLista, ListaCarregando } from './EstadosDaLista';
import styles from './ListasDaPortaria.module.css';

function resumir(aguardando: number, entraram: number): string {
  return `${aguardando} aguardando, ${entraram} já ${entraram === 1 ? 'entrou' : 'entraram'}`;
}

export function AutorizadosDeHoje({ autorizacoes }: { autorizacoes: AutorizacaoResponseDTO[] | undefined }) {
  const navegar = useNavigate();
  const aguardando = autorizacoes?.filter(({ entrouEm }) => !entrouEm);

  return (
    <Cartao
      titulo="Autorizados para hoje"
      complemento={
        autorizacoes?.length && aguardando
          ? resumir(aguardando.length, autorizacoes.length - aguardando.length)
          : null
      }
    >
      {!aguardando ? <ListaCarregando linhas={4} /> : null}
      {aguardando?.length === 0 ? (
        <AvisoDaLista
          titulo={autorizacoes?.length ? 'Todos os autorizados já entraram' : 'Ninguém autorizado para hoje'}
          texto="Quando um morador avisar de uma visita, ela aparece aqui."
        />
      ) : null}
      {aguardando?.length ? (
        <ul className={styles.autorizados}>
          {aguardando.map(({ id, nome, unidade, validade }) => (
            <li key={id} className={styles.linha}>
              <span className={styles.pessoa}>
                <span className={styles.nome}>{nome}</span>
                <span className={styles.detalhe}>
                  {formatarUnidade(unidade)}, {descreverValidade(validade, AGORA_FICTICIO)}
                </span>
              </span>
              <Botao
                variante="secondary"
                tamanho="sm"
                icone={LogIn}
                aria-label={`Registrar a entrada de ${nome}`}
                onClick={() => navegar(caminhoDoRegistroAutorizado(id))}
              >
                Registrar
              </Botao>
            </li>
          ))}
        </ul>
      ) : null}
    </Cartao>
  );
}
