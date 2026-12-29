interface SimboloMarcaProps {
  tamanho: number;
  emFundoEscuro?: boolean;
}

export function SimboloMarca({ tamanho, emFundoEscuro = false }: SimboloMarcaProps) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M11.2 2H9.3C9.3 9.5 6.8 16.5 1.5 21.8h8.3c1-5.5 1.4-12 1.4-19.8z" fill={emFundoEscuro ? 'var(--brand-ray)' : 'var(--text)'} />
      <path d="M12.8 2h1.9c0 7.5 2.5 14.5 7.8 19.8h-8.3c-1-5.5-1.4-12-1.4-19.8z" fill={emFundoEscuro ? 'var(--brand-facet)' : 'var(--accent)'} />
    </svg>
  );
}
