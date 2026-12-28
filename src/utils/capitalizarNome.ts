const PARTICULAS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);

export function capitalizarNome(nome: string): string {
  return nome
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((parte, indice) =>
      indice > 0 && PARTICULAS.has(parte) ? parte : parte.charAt(0).toUpperCase() + parte.slice(1),
    )
    .join(' ');
}
