import { useCallback } from 'react';
import { AtalhosDaPortaria } from '@/components/portaria/AtalhosDaPortaria';
import { AutorizadosCarregando, AutorizadosDeHoje } from '@/components/portaria/AutorizadosDeHoje';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { LupaDaBusca } from '@/components/portaria/LupaDaBusca';
import { RecadoCarregando, RecadoDaPortaria } from '@/components/portaria/RecadoDaPortaria';
import { UltimasEntradas } from '@/components/portaria/UltimasEntradas';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { useBuscaNoPortao } from '@/hooks/useBuscaNoPortao';
import { useDados } from '@/hooks/useDados';
import { useDigitarSemClicar } from '@/hooks/useDigitarSemClicar';
import { useRevelacao } from '@/hooks/useRevelacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useUsuario } from '@/providers/ProvedorSessao';
import { cabemAsUltimasEntradas } from '@/regras/ladoDaPortaria';
import { buscarPainelDaPortaria } from '@/services/portariaService';
import type { PainelPortariaResponseDTO } from '@/types/dto/portaria';
import styles from './PaginaPortaria.module.css';

export function PaginaPortaria() {
  useTituloDaAba('Portaria');
  const { busca, setBusca, campo, enviar } = useBuscaNoPortao();
  useDigitarSemClicar(campo);
  const { id: idUsuario } = useUsuario();
  const buscar = useCallback(() => buscarPainelDaPortaria(idUsuario), [idUsuario]);
  const { dados, falhou, tentarDeNovo } = useDados(buscar, { comEsqueleto: true });
  const tela = useRevelacao<HTMLDivElement>(dados !== null);

  return (
    <div ref={tela} className={styles.tela}>
      <section className={styles.balcao}>
        <header>
          <h1 className={styles.titulo}>Quem está no portão?</h1>
          <p className={styles.subtitulo}>Digite o nome ou a placa para saber se pode entrar.</p>
        </header>

        <form className={styles.busca} role="search" onSubmit={enviar}>
          <LupaDaBusca className={styles.lupa} size={26} strokeWidth={2} aria-hidden="true" />
          <input
            ref={campo}
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Nome ou placa"
            aria-label="Nome ou placa de quem está no portão"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
          />
        </form>

        <AtalhosDaPortaria />
      </section>

      <div className={styles.saber}>
        {dados ? (
          <OQueSaber painel={dados} />
        ) : falhou ? (
          <Cartao titulo="Recados e entradas">
            <AvisoDaLista
              titulo="Não foi possível carregar os recados e as entradas"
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
            <RecadoCarregando />
            <AutorizadosCarregando />
          </>
        )}
      </div>
    </div>
  );
}

function OQueSaber({ painel }: { painel: PainelPortariaResponseDTO }) {
  const { recadosEmAberto, autorizacoesDeHoje, entradasDeHoje } = painel;
  const aguardando = autorizacoesDeHoje.filter(({ entrouEm }) => !entrouEm);
  const sobraEspaco = cabemAsUltimasEntradas(aguardando.length);

  return (
    <>
      <RecadoDaPortaria recados={recadosEmAberto} />
      {aguardando.length ? (
        <AutorizadosDeHoje
          aguardando={aguardando}
          entraram={autorizacoesDeHoje.length - aguardando.length}
          justo={sobraEspaco}
        />
      ) : null}
      {sobraEspaco ? <UltimasEntradas entradas={entradasDeHoje} /> : null}
    </>
  );
}
