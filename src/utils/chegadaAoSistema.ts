const ESPERA_MAXIMA_MS = 2000;

let chegada: Promise<void> = Promise.resolve();

export function anunciarChegada(): () => void {
  let concluir = () => {};
  chegada = new Promise<void>((resolver) => {
    concluir = resolver;
    setTimeout(resolver, ESPERA_MAXIMA_MS);
  });
  return concluir;
}

export function esperarChegada(): Promise<void> {
  return chegada;
}
