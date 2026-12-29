import { useCallback, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AvisoDaLista, ListaCarregando } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { CartaoDaMoradia } from '@/components/unidades/CartaoDaMoradia';
import { MovimentoDaUnidade } from '@/components/unidades/MovimentoDaUnidade';
import { useDados } from '@/hooks/useDados';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useSessao } from '@/providers/ProvedorSessao';
import { montarMovimento } from '@/regras/movimentoDaUnidade';
import { caminhos } from '@/routes/caminhos';
import { buscarPaginaDaUnidade } from '@/services/unidadesService';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './PaginaDaUnidade.module.css';

export function PaginaDaUnidade() {
  const { unidade: chave = '' } = useParams();
  const navegar = useNavigate();
  const { usuario } = useSessao();
  const buscar = useCallback(async () => ({ pagina: await buscarPaginaDaUnidade(chave) }), [chave]);
  const { dados, falhou, tentarDeNovo, atualizar } = useDados(buscar);
  const pagina = dados?.pagina ?? null;
  const itens = useMemo(() => (pagina ? montarMovimento(pagina) : []), [pagina]);
  useTituloDaAba(pagina ? formatarUnidade(pagina.unidade.unidade) : 'Unidade');

  const mostrarEstado = () => {
    if (falhou) {
      return (
        <AvisoDaLista
          titulo="Não foi possível carregar a unidade"
          texto="Tente de novo em alguns instantes."
          acao={
            <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          }
        />
      );
    }
    if (!dados) return <ListaCarregando linhas={8} />;
    return (
      <AvisoDaLista
        titulo="Unidade não encontrada"
        texto="Ela pode ter sido excluída, ou o endereço está errado."
        acao={
          <Botao variante="secondary" tamanho="sm" onClick={() => navegar(caminhos.unidades)}>
            Ver todas as unidades
          </Botao>
        }
      />
    );
  };

  return (
    <div className={styles.tela}>
      <Link className={styles.voltar} to={caminhos.unidades}>
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
        Unidades e moradores
      </Link>
      {pagina && usuario ? (
        <div className={styles.conteudo}>
          <CartaoDaMoradia key={chave} pagina={pagina} usuario={usuario} aoAtualizar={atualizar} />
          <MovimentoDaUnidade key={`movimento-${chave}`} itens={itens} />
        </div>
      ) : (
        <>
          <h1 className="visually-hidden">Unidades e moradores</h1>
          <Cartao titulo="Unidade">{mostrarEstado()}</Cartao>
        </>
      )}
    </div>
  );
}
