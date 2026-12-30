import { useCallback } from 'react';
import { Search } from 'lucide-react';
import { AtalhosDaPortaria } from '@/components/portaria/AtalhosDaPortaria';
import { AutorizadosDeHoje } from '@/components/portaria/AutorizadosDeHoje';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { PendenciasCarregando, PendenciasDaPortaria } from '@/components/portaria/PendenciasDaPortaria';
import { UltimasEntradas } from '@/components/portaria/UltimasEntradas';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { useBuscaNoPortao } from '@/hooks/useBuscaNoPortao';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useDados } from '@/hooks/useDados';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useUsuario } from '@/providers/ProvedorSessao';
import { buscarPainelDaPortaria } from '@/services/portariaService';
import styles from './PaginaPortaria.module.css';

export function PaginaPortaria() {
  useTituloDaAba('Portaria');
  const { busca, setBusca, campo, enviar } = useBuscaNoPortao();
  const { id: idUsuario } = useUsuario();
  const buscar = useCallback(() => buscarPainelDaPortaria(idUsuario), [idUsuario]);
  const { dados, falhou, tentarDeNovo } = useDados(buscar, { comEsqueleto: true });
  const tela = useRevelacao<HTMLDivElement>(dados !== null);
  const ehEstreito = useConsultaMidia('(max-width: 599px)');

  return (
    <div ref={tela} className={styles.tela}>
      <section className={styles.balcao}>
        <header>
          <h1 className={styles.titulo}>Quem está no portão?</h1>
          <p className={styles.subtitulo}>Digite o nome ou a placa para saber se pode entrar.</p>
        </header>

        <form className={styles.busca} role="search" onSubmit={enviar}>
          <Search className={styles.lupa} size={26} strokeWidth={2} aria-hidden="true" />
          <input
            ref={campo}
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder={ehEstreito ? 'Nome ou placa' : 'Nome ou placa de quem está no portão'}
            aria-label="Nome ou placa de quem está no portão"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
          />
        </form>

        <AtalhosDaPortaria />

        {dados ? (
          <PendenciasDaPortaria recados={dados.recadosEmAberto} encomendas={dados.encomendasPendentes} />
        ) : falhou ? null : (
          <PendenciasCarregando />
        )}
      </section>

      <div className={styles.listas}>
        {falhou ? (
          <Cartao titulo="Entradas de hoje">
            <AvisoDaLista
              titulo="Não foi possível carregar as entradas"
              texto="A busca e os atalhos continuam funcionando."
              acao={
                <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                  Tentar de novo
                </Botao>
              }
            />
          </Cartao>
        ) : (
          <>
            <AutorizadosDeHoje autorizacoes={dados?.autorizacoesDeHoje} />
            <UltimasEntradas className={styles.entradas} entradas={dados?.entradasDeHoje} />
          </>
        )}
      </div>
    </div>
  );
}
