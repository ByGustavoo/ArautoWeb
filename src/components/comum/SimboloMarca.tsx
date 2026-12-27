interface SimboloMarcaProps {
  tamanho: number;
  emFundoEscuro?: boolean;
}

export function SimboloMarca({ tamanho, emFundoEscuro = false }: SimboloMarcaProps) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M2.5 4h6L12 13.5V21z" fill={emFundoEscuro ? 'var(--brand-ray)' : 'var(--text)'} />
      <path d="M21.5 4h-6L12 13.5V21z" fill={emFundoEscuro ? 'var(--brand-facet)' : 'var(--accent)'} />
    </svg>
  );
}
