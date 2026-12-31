const ESPERA_MAXIMA_MS = 2000;
const MINIMO_DO_ESQUELETO_MS = 500;

let chegada: Promise<void> = Promise.resolve();
let chegando = false;

export function anunciarChegada(): () => void {
  let concluir = () => {};
  chegando = true;
  chegada = new Promise<void>((resolver) => {
    concluir = () => {
      chegando = false;
      resolver();
    };
    setTimeout(concluir, ESPERA_MAXIMA_MS);
  });
  return concluir;
}

export function estaChegando(): boolean {
  return chegando;
}

export function esperarChegada(): Promise<void> {
  return chegada;
}

export function segurarEsqueleto(): Promise<unknown> {
  return Promise.all([esperarChegada(), new Promise((concluir) => setTimeout(concluir, MINIMO_DO_ESQUELETO_MS))]);
}
