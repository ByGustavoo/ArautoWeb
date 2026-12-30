import { flushSync } from 'react-dom';
import { anunciarChegada } from '@/utils/chegadaAoSistema';

const CLASSE_SAIDA = 'saindo-do-login';
const CLASSE_CHEGADA = 'chegando-do-login';
const CLASSE_MARCA_EM_VOO = 'marca-em-voo';
const DURACAO_CHEGADA_MS = 1500;
const ESPERA_MAXIMA_DA_TELA_MS = 600;
const INTERVALO_MS = 16;

interface TransicaoDeVisao {
  ready: Promise<void>;
  finished: Promise<void>;
}

interface DocumentoComTransicao {
  startViewTransition?: (atualizar: () => Promise<void> | void) => TransicaoDeVisao;
}

function esperarTelaPronta(): Promise<void> {
  return new Promise((resolver) => {
    const inicio = performance.now();
    const verificar = () => {
      const pronta = document.querySelector('main#conteudo h1');
      if (pronta || performance.now() - inicio > ESPERA_MAXIMA_DA_TELA_MS) resolver();
      else window.setTimeout(verificar, INTERVALO_MS);
    };
    verificar();
  });
}

export function transicionarParaOSistema(abrir: () => void): void {
  const documento = document as unknown as DocumentoComTransicao;

  if (!documento.startViewTransition || document.visibilityState !== 'visible') {
    flushSync(abrir);
    return;
  }

  const raiz = document.documentElement;
  const encerrarSaida = () => raiz.classList.remove(CLASSE_SAIDA);
  const encerrarChegada = () => raiz.classList.remove(CLASSE_CHEGADA, CLASSE_MARCA_EM_VOO);
  const concluirChegada = anunciarChegada();
  raiz.classList.add(CLASSE_SAIDA, CLASSE_CHEGADA);

  const transicao = documento.startViewTransition(async () => {
    flushSync(abrir);
    await esperarTelaPronta();
    window.scrollTo(0, 0);
  });
  transicao.ready.then(
    () => {
      raiz.classList.add(CLASSE_MARCA_EM_VOO);
      window.setTimeout(encerrarChegada, DURACAO_CHEGADA_MS);
    },
    () => {
      encerrarSaida();
      encerrarChegada();
    },
  );
  transicao.finished.then(encerrarSaida, encerrarSaida);
  transicao.finished.then(concluirChegada, concluirChegada);
}
